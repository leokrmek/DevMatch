-- 011_broadcast_authorization.sql
--
-- Restricts Supabase Realtime Broadcast subscriptions so only conversation
-- participants can subscribe to a conversation's private channel.
--
-- Channel naming convention: 'conversation:{conversationId}'
--
-- PREREQUISITE — must be done in the Supabase Dashboard before applying:
--   Realtime → Broadcast → Authorization → toggle ON
--   This creates the realtime.messages table with RLS already enabled.
--   Without that toggle, this policy is created but never enforced and
--   channels remain public.
--
-- The server publishes via the HTTP Broadcast API using the service role key.
-- Within Supabase's Realtime Authorization model, the service role key holds
-- full Postgres database privileges and is the authorized server-side publisher.
-- No INSERT policy on realtime.messages is required for server-side publishing.

drop policy if exists "Participants can receive conversation broadcasts" on realtime.messages;

create policy "Participants can receive conversation broadcasts"
  on realtime.messages
  for select
  to authenticated
  using (
    realtime.topic() like 'conversation:%'
    and exists (
      select 1
      from public.conversations c
      where c.id = split_part(realtime.topic(), ':', 2)::uuid
        and (c.employer_id = auth.uid() or c.developer_id = auth.uid())
    )
  );
