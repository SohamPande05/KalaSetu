-- Step 8 for the existing KalaSetu schema; review and run in the Supabase SQL Editor
-- AFTER step-4-product-media.sql and step-6-product-persistence.sql.
--
-- Goals:
--   1. Buyers (anon/authenticated) can read ONLY active products and public artisan
--      discovery fields (region, category, experience, verified/GI flags).
--   2. Draft products and ALL product-audio voice stories stay strictly owner-only.
--   3. Private product-images stay private for drafts, while objects linked to an
--      active product become readable by anon/authenticated (for signed URLs).
--   4. No profiles.phone_number or email is exposed in buyer catalog queries.

begin;

-- Lookup tables are publicly readable
alter table public.categories enable row level security;
alter table public.regions enable row level security;
grant select on table public.categories, public.regions to anon, authenticated;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
on public.categories
for select
to anon, authenticated
using (true);

drop policy if exists regions_public_read on public.regions;
create policy regions_public_read
on public.regions
for select
to anon, authenticated
using (true);

-- Replace Step 4's broad restrictive guard on BOTH buckets with:
--   1. product-audio: strictly owner-only for ALL operations (read & write).
--   2. product-images: owner-only for writes; reads allowed for owner OR active product.
drop policy if exists product_media_owner_guard on storage.objects;

drop policy if exists product_audio_owner_guard on storage.objects;
create policy product_audio_owner_guard
on storage.objects
as restrictive
for all
to anon, authenticated
using (
  bucket_id <> 'product-audio'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id <> 'product-audio'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_insert_owner_guard on storage.objects;
create policy product_images_insert_owner_guard
on storage.objects
as restrictive
for insert
to anon, authenticated
with check (
  bucket_id <> 'product-images'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_update_owner_guard on storage.objects;
create policy product_images_update_owner_guard
on storage.objects
as restrictive
for update
to anon, authenticated
using (
  bucket_id <> 'product-images'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id <> 'product-images'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_delete_owner_guard on storage.objects;
create policy product_images_delete_owner_guard
on storage.objects
as restrictive
for delete
to anon, authenticated
using (
  bucket_id <> 'product-images'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists product_images_read_active_storage on storage.objects;
create policy product_images_read_active_storage
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'product-images'
  and exists (
    select 1
    from public.product_images pi
    join public.products p on p.id = pi.product_id
    where pi.image_url = storage.objects.name
      and p.status = 'active'::public.product_status
  )
);

commit;
