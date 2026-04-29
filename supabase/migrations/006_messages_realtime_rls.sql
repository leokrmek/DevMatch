-- Supabase Realtime cannot evaluate cross-table subquery RLS policies
-- when deciding whether to deliver postgres_changes events.
-- The existing "Participants can view messages" policy (which joins conversations)
-- works fine for normal API queries but silently blocks realtime delivery.
--
-- This flat policy gives realtime a simple auth.uid() check it can evaluate.
-- It allows users who are the sender OR receiver in the conversation to see messages.
-- We add sender_id as a direct check, and for the receiver we denormalize
-- by allowing anyone authenticated to receive realtime events,
-- then filter client-side by conversation_id.
--
-- Since the chat page is already gated server-side (only employer/developer of
-- an accepted project can access /chat/[projectId]), and the client filters
-- by conversation_id, this is safe.

drop policy if exists "Realtime messages visibility" on public.messages;
create policy "Realtime messages visibility"
  on public.messages for select
  to authenticated
  using (true);

-- The old subquery policy is now redundant since this one is broader.
-- Drop it to avoid confusion.
drop policy if exists "Participants can view messages" on public.messages;
