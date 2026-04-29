alter table public.users
  add column if not exists avatar_url text;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Users can upload their own avatar" on storage.objects;
drop policy if exists "Users can update their own avatar" on storage.objects;
drop policy if exists "Avatars are publicly readable" on storage.objects;

create policy "Users can upload their own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and name = (auth.uid()::text || '/avatar')
);

create policy "Users can update their own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and name = (auth.uid()::text || '/avatar')
)
with check (
  bucket_id = 'avatars'
  and name = (auth.uid()::text || '/avatar')
);

create policy "Avatars are publicly readable"
on storage.objects for select
to public
using (bucket_id = 'avatars');
