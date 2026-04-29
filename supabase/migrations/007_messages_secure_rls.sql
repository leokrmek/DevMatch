-- =============================================================
-- Secure messages RLS without breaking Supabase Realtime
-- =============================================================
--
-- The problem with migration 003's original "Participants can view messages"
-- policy was that it used a cross-table subquery (JOIN to conversations).
-- Supabase Realtime evaluates RLS when deciding whether to deliver a
-- postgres_changes event, and it cannot resolve cross-table subqueries in
-- that evaluation path — so realtime events were silently dropped.
--
-- Migration 006 worked around this by replacing the subquery policy with
-- `using (true)`, making ALL authenticated users able to read ALL messages.
-- That fixed realtime delivery but broke security.
--
-- The correct fix: denormalize employer_id and developer_id directly into
-- the messages table.  The RLS policy then becomes a simple flat check:
--   auth.uid() = employer_id OR auth.uid() = developer_id
-- No cross-table lookup → Supabase Realtime can evaluate it reliably.
-- =============================================================

-- Step 1: Add denormalized participant columns (nullable first for backfill)
alter table public.messages
  add column if not exists employer_id uuid references auth.users(id),
  add column if not exists developer_id uuid references auth.users(id);

-- Step 2: Backfill existing rows from conversations
update public.messages m
set
  employer_id  = c.employer_id,
  developer_id = c.developer_id
from public.conversations c
where m.conversation_id = c.id;

-- Step 3: Enforce NOT NULL now that all rows are backfilled
alter table public.messages
  alter column employer_id  set not null,
  alter column developer_id set not null;

-- Step 4: Add indexes for the RLS predicate
create index if not exists idx_messages_employer_id  on public.messages(employer_id);
create index if not exists idx_messages_developer_id on public.messages(developer_id);

-- =============================================================
-- Step 5: Replace all message RLS policies with flat versions
-- =============================================================

-- Drop the permissive workaround from migration 006
drop policy if exists "Realtime messages visibility" on public.messages;

-- Drop the subquery-based policies from migration 003 (may already be gone)
drop policy if exists "Participants can view messages" on public.messages;
drop policy if exists "Participants can send messages" on public.messages;

-- SELECT: only the conversation's employer and developer may read messages.
-- Flat check — no subquery — Supabase Realtime can evaluate this correctly.
create policy "Participants can view messages"
  on public.messages for select
  to authenticated
  using (auth.uid() = employer_id or auth.uid() = developer_id);

-- INSERT: sender must be a participant AND must identify themselves as sender.
-- This prevents a participant from spoofing sender_id.
create policy "Participants can send messages"
  on public.messages for insert
  to authenticated
  with check (
    auth.uid() = sender_id
    and (auth.uid() = employer_id or auth.uid() = developer_id)
  );
