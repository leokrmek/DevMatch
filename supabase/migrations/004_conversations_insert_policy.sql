-- Allow employers and developers to create a conversation they are part of
drop policy if exists "Participants can create conversation" on public.conversations;
create policy "Participants can create conversation"
  on public.conversations for insert
  to authenticated
  with check (auth.uid() = employer_id or auth.uid() = developer_id);
