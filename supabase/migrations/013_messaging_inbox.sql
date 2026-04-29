-- 013_messaging_inbox.sql
--
-- Async inbox-style messaging between employers and accepted developers.
-- One thread per (employer, developer, project). No realtime. No chat.
-- Messaging is only allowed after an application has been accepted.

-- ----------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------

create table public.message_threads (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects(id) on delete cascade,
  employer_id     uuid not null references public.users(id)    on delete cascade,
  developer_id    uuid not null references public.users(id)    on delete cascade,
  subject         text not null default '',
  last_message_at timestamptz not null default now(),
  last_sender_id  uuid references public.users(id) on delete set null,
  created_at      timestamptz not null default now(),

  -- One thread per accepted project relationship. NULLs would break this
  -- uniqueness guarantee, so project_id is NOT NULL above.
  constraint unique_project_thread unique (employer_id, developer_id, project_id)
);

create table public.messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid        not null references public.message_threads(id) on delete cascade,
  sender_id  uuid        not null references public.users(id)           on delete cascade,
  body       text        not null,
  read_at    timestamptz,
  created_at timestamptz not null default now(),

  constraint body_not_empty   check (char_length(trim(body)) > 0),
  constraint body_max_length  check (char_length(body) <= 5000)
);

-- ----------------------------------------------------------------
-- 2. Indexes
-- ----------------------------------------------------------------

-- Inbox queries: threads sorted by recent activity, per user
create index idx_threads_employer  on public.message_threads (employer_id,  last_message_at desc);
create index idx_threads_developer on public.message_threads (developer_id, last_message_at desc);

-- Message list inside a thread (chronological)
create index idx_messages_thread   on public.messages (thread_id, created_at asc);

-- Unread detection
create index idx_messages_unread   on public.messages (thread_id, read_at) where read_at is null;

-- ----------------------------------------------------------------
-- 3. Trigger: keep thread metadata current after each message insert
-- ----------------------------------------------------------------

create or replace function public.sync_thread_on_message()
returns trigger
language plpgsql
security definer                -- bypass RLS so the trigger can always update the thread
set search_path = public
as $$
begin
  update public.message_threads
  set
    last_message_at = new.created_at,
    last_sender_id  = new.sender_id
  where id = new.thread_id;
  return new;
end;
$$;

create trigger trg_sync_thread_on_message
after insert on public.messages
for each row execute function public.sync_thread_on_message();

-- ----------------------------------------------------------------
-- 4. Row Level Security
-- ----------------------------------------------------------------

alter table public.message_threads enable row level security;
alter table public.messages        enable row level security;

-- ── message_threads ─────────────────────────────────────────────

-- Both participants can read their own threads
create policy "threads: participants can read"
  on public.message_threads
  for select
  using (
    auth.uid() = employer_id
    or auth.uid() = developer_id
  );

-- Only the employer can start a thread, and only when an accepted
-- application ties them to the developer on this project.
create policy "threads: employer can create"
  on public.message_threads
  for insert
  with check (
    auth.uid() = employer_id
    and exists (
      select 1
      from   public.applications a
      join   public.projects     p on p.id = a.project_id
      where  a.project_id   = message_threads.project_id
        and  a.developer_id = message_threads.developer_id
        and  p.employer_id  = auth.uid()
        and  a.status       = 'accepted'
    )
  );

-- ── messages ────────────────────────────────────────────────────

-- Both participants can read messages in their threads
create policy "messages: participants can read"
  on public.messages
  for select
  using (
    exists (
      select 1
      from   public.message_threads t
      where  t.id = thread_id
        and  (t.employer_id = auth.uid() or t.developer_id = auth.uid())
    )
  );

-- Both participants can send messages; sender_id must be themselves
create policy "messages: participants can send"
  on public.messages
  for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1
      from   public.message_threads t
      where  t.id = thread_id
        and  (t.employer_id = auth.uid() or t.developer_id = auth.uid())
    )
  );

-- The recipient (non-sender) can mark messages as read
create policy "messages: recipient can mark read"
  on public.messages
  for update
  using (
    sender_id != auth.uid()
    and exists (
      select 1
      from   public.message_threads t
      where  t.id = thread_id
        and  (t.employer_id = auth.uid() or t.developer_id = auth.uid())
    )
  )
  with check (true);
