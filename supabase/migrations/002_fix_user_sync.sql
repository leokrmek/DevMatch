-- ============================================================
-- FIX: handle_new_user trigger + backfill existing auth users
--
-- Root cause: if raw_user_meta_data is missing 'name' or 'role'
-- on signup, the INSERT fails silently (NOT NULL constraint) and
-- public.users never gets the row — breaking FK on projects.
-- ============================================================

-- Step 1: Recreate the function with null-safe COALESCE fallbacks
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, role, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'role', 'developer'),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Step 2: Recreate the trigger (ensures it is attached even if it was missing)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Step 3: Backfill — sync any auth users who signed up before the trigger was fixed
insert into public.users (id, role, name, email)
select
  id,
  coalesce(raw_user_meta_data ->> 'role', 'developer'),
  coalesce(raw_user_meta_data ->> 'name', split_part(email, '@', 1)),
  email
from auth.users
on conflict (id) do nothing;
