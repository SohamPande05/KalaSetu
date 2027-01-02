-- Step 4 for the existing KalaSetu schema; review before running in Supabase SQL Editor.
-- This creates private buckets and owner-folder access; it does not upload media.

begin;

do $buckets$
declare
  current_bucket storage.buckets%rowtype;
begin
  select * into current_bucket
  from storage.buckets
  where id = 'product-images';

  if found then
    if current_bucket.name <> 'product-images'
      or current_bucket.public
      or current_bucket.file_size_limit is distinct from 10485760::bigint
      or current_bucket.allowed_mime_types is distinct from
        array['image/jpeg', 'image/png', 'image/webp']::text[] then
      raise exception 'Existing product-images bucket has different access or upload settings; review it manually.';
    end if;
  else
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'product-images',
      'product-images',
      false,
      10485760,
      array['image/jpeg', 'image/png', 'image/webp']::text[]
    );
  end if;

  select * into current_bucket
  from storage.buckets
  where id = 'product-audio';

  if found then
    if current_bucket.name <> 'product-audio'
      or current_bucket.public
      or current_bucket.file_size_limit is distinct from 10485760::bigint
      or current_bucket.allowed_mime_types is distinct from
        array['audio/mp4', 'audio/webm']::text[] then
      raise exception 'Existing product-audio bucket has different access or upload settings; review it manually.';
    end if;
  else
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'product-audio',
      'product-audio',
      false,
      10485760,
      array['audio/mp4', 'audio/webm']::text[]
    );
  end if;
end;
$buckets$;

alter table public.products
  add column if not exists voice_story_path text;

-- A restrictive guard also constrains any existing permissive Storage policies.
drop policy if exists product_media_owner_guard on storage.objects;
create policy product_media_owner_guard
on storage.objects
as restrictive
for all
to anon, authenticated
using (
  bucket_id not in ('product-images', 'product-audio')
  or (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id not in ('product-images', 'product-audio')
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_owner_select on storage.objects;
create policy product_images_owner_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_owner_insert on storage.objects;
create policy product_images_owner_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_owner_update on storage.objects;
create policy product_images_owner_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_owner_delete on storage.objects;
create policy product_images_owner_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_audio_owner_select on storage.objects;
create policy product_audio_owner_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'product-audio'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_audio_owner_insert on storage.objects;
create policy product_audio_owner_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-audio'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_audio_owner_update on storage.objects;
create policy product_audio_owner_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-audio'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'product-audio'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_audio_owner_delete on storage.objects;
create policy product_audio_owner_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-audio'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

commit;
