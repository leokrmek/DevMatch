-- =============================================================
-- Transactional application acceptance
-- =============================================================
--
-- Replaces the four sequential service-layer writes with a single
-- database function that runs inside one transaction.
--
-- Previously the service called:
--   1. UPDATE applications SET status = 'accepted' WHERE id = ?
--   2. UPDATE applications SET status = 'rejected' WHERE project_id = ? AND id != ?
--   3. UPDATE projects     SET status = 'closed'   WHERE id = ?
--   4. INSERT INTO conversations ...
--
-- If any step failed after the first, the database was left inconsistent
-- (e.g. one application accepted but the project still open, or two
-- concurrent requests accepting different candidates for the same project).
--
-- This function:
--   - Acquires FOR UPDATE locks on the project and application rows
--     so concurrent calls serialise rather than race
--   - Performs all writes in a single atomic transaction
--   - Raises named exceptions that the service layer can map to
--     user-facing errors (no leaking of internal SQL errors)
--   - Uses SECURITY DEFINER so it can update rows that the calling
--     user might not own (e.g. rejecting other developers' applications)
--     while still doing explicit employer-ownership checks internally
-- =============================================================

create or replace function public.accept_application(
  p_application_id uuid,
  p_employer_id    uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project_id       uuid;
  v_developer_id     uuid;
  v_project_employer uuid;
  v_project_status   text;
begin
  -- Lock the target application row so no concurrent call can act on
  -- the same application while we are running.
  select project_id, developer_id
  into   v_project_id, v_developer_id
  from   applications
  where  id = p_application_id
  for update;                    -- blocks any concurrent UPDATE on this row

  if not found then
    raise exception 'Application not found'
      using errcode = 'P0002';  -- no_data_found (standard PL/pgSQL code)
  end if;

  -- Lock the project row too, to prevent two simultaneous accepts on
  -- different applications for the same project.
  select employer_id, status
  into   v_project_employer, v_project_status
  from   projects
  where  id = v_project_id
  for update;

  -- Authorization: caller must own the project.
  if v_project_employer is distinct from p_employer_id then
    raise exception 'Forbidden'
      using errcode = 'P0001';
  end if;

  -- Idempotency guard: if the project is already closed a previous
  -- successful call already ran; treat this as a no-op conflict.
  if v_project_status = 'closed' then
    raise exception 'Project already closed'
      using errcode = 'P0001';
  end if;

  -- 1. Accept the chosen application.
  update applications
  set    status = 'accepted'
  where  id = p_application_id;

  -- 2. Reject every other application for this project.
  update applications
  set    status = 'rejected'
  where  project_id = v_project_id
    and  id        != p_application_id;

  -- 3. Close the project.
  update projects
  set    status = 'closed'
  where  id = v_project_id;

  -- 4. Create the conversation (idempotent via ON CONFLICT DO NOTHING —
  --    conversations.project_id has a UNIQUE constraint).
  insert into conversations (project_id, employer_id, developer_id)
  values (v_project_id, p_employer_id, v_developer_id)
  on conflict (project_id) do nothing;
end;
$$;

-- Allow authenticated users (employers) to call this function.
grant execute on function public.accept_application(uuid, uuid) to authenticated;
