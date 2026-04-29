alter table public.users
  add column if not exists avatar_url text;

alter table public.users enable row level security;

drop policy if exists "Users can update own record" on public.users;
create policy "Users can update own record"
  on public.users for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Users can upload their own avatar" on storage.objects;
drop policy if exists "Users can update their own avatar" on storage.objects;
drop policy if exists "Users can delete their own avatar" on storage.objects;
drop policy if exists "Avatars are publicly readable" on storage.objects;

create policy "Users can upload their own avatar"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and storage.filename(name) in ('avatar', 'avatar.jpg', 'avatar.jpeg', 'avatar.png', 'avatar.webp', 'avatar.gif')
);

create policy "Users can update their own avatar"
on storage.objects for update
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and storage.filename(name) in ('avatar', 'avatar.jpg', 'avatar.jpeg', 'avatar.png', 'avatar.webp', 'avatar.gif')
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and storage.filename(name) in ('avatar', 'avatar.jpg', 'avatar.jpeg', 'avatar.png', 'avatar.webp', 'avatar.gif')
);

create policy "Users can delete their own avatar"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
  and storage.filename(name) in ('avatar', 'avatar.jpg', 'avatar.jpeg', 'avatar.png', 'avatar.webp', 'avatar.gif')
);

create policy "Avatars are publicly readable"
on storage.objects for select
to public
using (bucket_id = 'avatars');
