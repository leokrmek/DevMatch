-- Prevent applications from being inserted on closed projects.
--
-- The original "Developers can apply to projects" policy only checked that
-- the inserting user is a developer. It did not check project.status, so
-- closed projects could still receive applications from authenticated clients
-- that bypassed the UI.
--
-- This replacement policy adds a sub-select that requires the target project
-- to have status = 'open'. INSERT is refused at the database layer regardless
-- of which code path triggered it.

drop policy if exists "Developers can apply to projects" on public.applications;

create policy "Developers can apply to projects"
  on public.applications for insert
  to authenticated
  with check (
    auth.uid() = developer_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'developer'
    and exists (
      select 1 from public.projects
      where id = project_id
        and status = 'open'
    )
  );
