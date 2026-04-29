-- Required for Supabase Realtime filtered subscriptions.
-- Without REPLICA IDENTITY FULL, postgres_changes filters on non-PK columns
-- (like conversation_id) are silently dropped — events never reach the client.
alter table public.messages replica identity full;
