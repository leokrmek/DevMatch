-- ============================================================
-- TABLES (idempotent — safe to re-run)
-- ============================================================

create table if not exists public.users (
  id         uuid        primary key references auth.users(id) on delete cascade,
  role       text        not null check (role in ('employer', 'developer')),
  name       text        not null,
  email      text        not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.developer_profiles (
  id               uuid    primary key default gen_random_uuid(),
  user_id          uuid    not null unique references public.users(id) on delete cascade,
  bio              text,
  skills           text[]  not null default '{}',
  experience_years integer,
  portfolio_url    text,
  github_url       text
);

create table if not exists public.projects (
  id           uuid        primary key default gen_random_uuid(),
  employer_id  uuid        not null references public.users(id) on delete cascade,
  title        text        not null,
  description  text        not null,
  requirements text[]      not null default '{}',
  budget       numeric,
  deadline     date,
  status       text        not null default 'open' check (status in ('open', 'closed')),
  created_at   timestamptz not null default now()
);

create table if not exists public.applications (
  id           uuid        primary key default gen_random_uuid(),
  project_id   uuid        not null references public.projects(id) on delete cascade,
  developer_id uuid        not null references public.users(id) on delete cascade,
  cover_letter text,
  status       text        not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at   timestamptz not null default now(),
  unique (project_id, developer_id)
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists idx_developer_profiles_user_id on public.developer_profiles(user_id);
create index if not exists idx_projects_employer_id       on public.projects(employer_id);
create index if not exists idx_projects_status            on public.projects(status);
create index if not exists idx_applications_project_id    on public.applications(project_id);
create index if not exists idx_applications_developer_id  on public.applications(developer_id);

-- ============================================================
-- TRIGGER: sync auth.users → public.users on signup
-- ============================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, role, name, email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'role',
    new.raw_user_meta_data ->> 'name',
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.users              enable row level security;
alter table public.developer_profiles enable row level security;
alter table public.projects           enable row level security;
alter table public.applications       enable row level security;

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------

drop policy if exists "Authenticated users can view all users" on public.users;
create policy "Authenticated users can view all users"
  on public.users for select
  to authenticated
  using (true);

drop policy if exists "Users can update own record" on public.users;
create policy "Users can update own record"
  on public.users for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ------------------------------------------------------------
-- developer_profiles
-- ------------------------------------------------------------

drop policy if exists "Authenticated users can view all profiles" on public.developer_profiles;
create policy "Authenticated users can view all profiles"
  on public.developer_profiles for select
  to authenticated
  using (true);

drop policy if exists "Developer can insert own profile" on public.developer_profiles;
create policy "Developer can insert own profile"
  on public.developer_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Developer can update own profile" on public.developer_profiles;
create policy "Developer can update own profile"
  on public.developer_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Developer can delete own profile" on public.developer_profiles;
create policy "Developer can delete own profile"
  on public.developer_profiles for delete
  to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- projects
-- ------------------------------------------------------------

drop policy if exists "Projects are publicly viewable" on public.projects;
create policy "Projects are publicly viewable"
  on public.projects for select
  using (true);

drop policy if exists "Employers can create projects" on public.projects;
create policy "Employers can create projects"
  on public.projects for insert
  to authenticated
  with check (
    auth.uid() = employer_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'employer'
  );

drop policy if exists "Employers can update own projects" on public.projects;
create policy "Employers can update own projects"
  on public.projects for update
  to authenticated
  using (auth.uid() = employer_id)
  with check (auth.uid() = employer_id);

drop policy if exists "Employers can delete own projects" on public.projects;
create policy "Employers can delete own projects"
  on public.projects for delete
  to authenticated
  using (auth.uid() = employer_id);

-- ------------------------------------------------------------
-- applications
-- ------------------------------------------------------------

drop policy if exists "Applications visible to parties involved" on public.applications;
create policy "Applications visible to parties involved"
  on public.applications for select
  to authenticated
  using (
    auth.uid() = developer_id
    or exists (
      select 1 from public.projects
      where id = project_id and employer_id = auth.uid()
    )
  );

drop policy if exists "Developers can apply to projects" on public.applications;
create policy "Developers can apply to projects"
  on public.applications for insert
  to authenticated
  with check (
    auth.uid() = developer_id
    and (auth.jwt() -> 'user_metadata' ->> 'role') = 'developer'
  );

drop policy if exists "Employers can update application status" on public.applications;
create policy "Employers can update application status"
  on public.applications for update
  to authenticated
  using (
    exists (
      select 1 from public.projects
      where id = project_id and employer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects
      where id = project_id and employer_id = auth.uid()
    )
  );

drop policy if exists "Developers can withdraw applications" on public.applications;
create policy "Developers can withdraw applications"
  on public.applications for delete
  to authenticated
  using (auth.uid() = developer_id);
