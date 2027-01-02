-- Step 6 for the existing KalaSetu schema; review and run in the Supabase SQL Editor
-- AFTER step-4-product-media.sql. Do not run this on an empty database.
--
-- Goals:
--   1. New products always default to 'draft' (never auto-published).
--   2. Draft products are readable only by their owning artisan (or admin).
--   3. Active products are publicly readable; owners can insert/update/delete only their own.
--   4. product_images rows can be inserted/updated/deleted only by the owning artisan.
--   5. Private product-images / product-audio buckets remain owner-only for now;
--      public buyer image delivery will be reviewed separately in Step 8.

begin;

alter table public.products
  alter column status set default 'draft'::public.product_status;

alter table public.products
  add column if not exists voice_story_path text;

alter table public.products enable row level security;
alter table public.product_images enable row level security;

grant select on table public.products, public.product_images to anon, authenticated;
grant insert, update, delete on table public.products, public.product_images to authenticated;

-- Products policies
drop policy if exists products_read_active on public.products;
create policy products_read_active
on public.products
for select
to anon, authenticated
using (status = 'active'::public.product_status);

drop policy if exists products_read_owner_or_admin on public.products;
create policy products_read_owner_or_admin
on public.products
for select
to authenticated
using (
  artisan_id = (select auth.uid())
  or (select private.is_admin())
);

drop policy if exists products_insert_owner on public.products;
create policy products_insert_owner
on public.products
for insert
to authenticated
with check (
  artisan_id = (select auth.uid())
  and status = 'draft'::public.product_status
  and exists (
    select 1
    from public.artisans a
    where a.id = (select auth.uid())
  )
);

drop policy if exists products_update_owner on public.products;
create policy products_update_owner
on public.products
for update
to authenticated
using (
  artisan_id = (select auth.uid())
  or (select private.is_admin())
)
with check (
  artisan_id = (select auth.uid())
  or (select private.is_admin())
);

drop policy if exists products_delete_owner on public.products;
create policy products_delete_owner
on public.products
for delete
to authenticated
using (
  artisan_id = (select auth.uid())
  or (select private.is_admin())
);

-- Product images policies
drop policy if exists product_images_read_active_products on public.product_images;
create policy product_images_read_active_products
on public.product_images
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and p.status = 'active'::public.product_status
  )
);

drop policy if exists product_images_read_owner_or_admin on public.product_images;
create policy product_images_read_owner_or_admin
on public.product_images
for select
to authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and (
        p.artisan_id = (select auth.uid())
        or (select private.is_admin())
      )
  )
);

drop policy if exists product_images_insert_owner on public.product_images;
create policy product_images_insert_owner
on public.product_images
for insert
to authenticated
with check (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and p.artisan_id = (select auth.uid())
  )
);

drop policy if exists product_images_update_owner on public.product_images;
create policy product_images_update_owner
on public.product_images
for update
to authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and (
        p.artisan_id = (select auth.uid())
        or (select private.is_admin())
      )
  )
)
with check (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and (
        p.artisan_id = (select auth.uid())
        or (select private.is_admin())
      )
  )
);

drop policy if exists product_images_delete_owner on public.product_images;
create policy product_images_delete_owner
on public.product_images
for delete
to authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and (
        p.artisan_id = (select auth.uid())
        or (select private.is_admin())
      )
  )
);

-- Verification checks
do $verify$
declare
  status_default text;
begin
  select column_default
  into status_default
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'products'
    and column_name = 'status';

  if status_default is null or status_default not like '%draft%' then
    raise exception 'public.products.status does not default to draft.';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'products'
      and column_name = 'voice_story_path'
  ) then
    raise exception 'public.products.voice_story_path is missing.';
  end if;
end;
$verify$;

commit;
