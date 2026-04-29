-- 012_remove_chat.sql
--
-- Removes all chat-related database objects:
--   - realtime.messages broadcast authorization policy
--   - public.conversations table (policies, indexes cascade)
--   - public.messages table (policies, indexes, publication membership cascade)
--   - Replaces accept_application() without the conversation creation step
--
-- Safe to apply: no application code references these objects after the
-- accompanying frontend and service-layer cleanup (PR removing chat).

-- ----------------------------------------------------------------
-- 1. Drop Broadcast authorization policy (migration 011)
-- ----------------------------------------------------------------
drop policy if exists "Participants can receive conversation broadcasts" on realtime.messages;

-- ----------------------------------------------------------------
-- 2. Replace accept_application() — remove conversation insert (step 4)
-- ----------------------------------------------------------------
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
  select project_id, developer_id
  into   v_project_id, v_developer_id
  from   applications
  where  id = p_application_id
  for update;

  if not found then
    raise exception 'Application not found'
      using errcode = 'P0002';
  end if;

  select employer_id, status
  into   v_project_employer, v_project_status
  from   projects
  where  id = v_project_id
  for update;

  if v_project_employer is distinct from p_employer_id then
    raise exception 'Forbidden'
      using errcode = 'P0001';
  end if;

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
end;
$$;

grant execute on function public.accept_application(uuid, uuid) to authenticated;

-- ----------------------------------------------------------------
-- 3. Remove messages from the realtime publication, then drop it
-- ----------------------------------------------------------------
alter publication supabase_realtime drop table public.messages;

drop table if exists public.messages cascade;

-- ----------------------------------------------------------------
-- 4. Drop conversations table (policies and indexes cascade)
-- ----------------------------------------------------------------
drop table if exists public.conversations cascade;
