-- Fix RLS policies to use public.users.role instead of auth.jwt() user_metadata.
--
-- Previously, "Employers can create projects" and "Developers can apply to projects"
-- checked (auth.jwt() -> 'user_metadata' ->> 'role'). This is inconsistent with the
-- rest of the app, which treats public.users.role as the single source of truth.
--
-- Replacement policies use a subquery into public.users so the role check is always
-- authoritative and never depends on JWT metadata being in sync.

-- ------------------------------------------------------------
-- projects: employers can create
-- ------------------------------------------------------------

drop policy if exists "Employers can create projects" on public.projects;

create policy "Employers can create projects"
  on public.projects for insert
  to authenticated
  with check (
    auth.uid() = employer_id
    and exists (
      select 1 from public.users
      where id = auth.uid()
        and role = 'employer'
    )
  );

-- ------------------------------------------------------------
-- applications: developers can apply (includes open-project guard from 008)
-- ------------------------------------------------------------

drop policy if exists "Developers can apply to projects" on public.applications;

create policy "Developers can apply to projects"
  on public.applications for insert
  to authenticated
  with check (
    auth.uid() = developer_id
    and exists (
      select 1 from public.users
      where id = auth.uid()
        and role = 'developer'
    )
    and exists (
      select 1 from public.projects
      where id = project_id
        and status = 'open'
    )
  );
