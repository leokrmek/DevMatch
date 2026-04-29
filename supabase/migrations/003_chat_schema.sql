-- ============================================================
-- conversations table
-- ============================================================

create table if not exists public.conversations (
  id           uuid        primary key default gen_random_uuid(),
  project_id   uuid        not null unique references public.projects(id) on delete cascade,
  employer_id  uuid        not null references public.users(id) on delete cascade,
  developer_id uuid        not null references public.users(id) on delete cascade,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- messages table
-- ============================================================

create table if not exists public.messages (
  id              uuid        primary key default gen_random_uuid(),
  conversation_id uuid        not null references public.conversations(id) on delete cascade,
  sender_id       uuid        not null references public.users(id) on delete cascade,
  body            text        not null check (char_length(body) > 0),
  created_at      timestamptz not null default now()
);

-- ============================================================
-- Indexes
-- ============================================================

create index if not exists idx_conversations_project_id   on public.conversations(project_id);
create index if not exists idx_messages_conversation_id   on public.messages(conversation_id);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.conversations enable row level security;
alter table public.messages       enable row level security;

-- conversations: only the employer and developer in that conversation
drop policy if exists "Conversation participants can view" on public.conversations;
create policy "Conversation participants can view"
  on public.conversations for select
  to authenticated
  using (auth.uid() = employer_id or auth.uid() = developer_id);

drop policy if exists "Participants can create conversation" on public.conversations;
create policy "Participants can create conversation"
  on public.conversations for insert
  to authenticated
  with check (auth.uid() = employer_id or auth.uid() = developer_id);

-- messages: only participants of the related conversation can read
drop policy if exists "Participants can view messages" on public.messages;
create policy "Participants can view messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.employer_id = auth.uid() or c.developer_id = auth.uid())
    )
  );

-- messages: only participants can send, and sender_id must be themselves
drop policy if exists "Participants can send messages" on public.messages;
create policy "Participants can send messages"
  on public.messages for insert
  to authenticated
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.employer_id = auth.uid() or c.developer_id = auth.uid())
    )
  );

-- ============================================================
-- Enable Realtime for messages
-- ============================================================

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
