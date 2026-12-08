-- Incremental hardening for the existing KalaSetu schema; do not run on an empty database.

begin;

alter table public.products
  alter column status set default 'draft'::public.product_status;

drop policy if exists profiles_insert_self_customer on public.profiles;
drop policy if exists profiles_insert_self_customer_or_artisan on public.profiles;
create policy profiles_insert_self_customer_or_artisan
on public.profiles
for insert
to authenticated
with check (
  id = (select auth.uid())
  and role in ('customer'::public.user_role, 'artisan'::public.user_role)
);

grant insert on table public.profiles to authenticated;

create or replace function private.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.role is distinct from old.role and not private.is_admin() then
    raise exception 'Only an admin can change a profile role.'
      using errcode = '42501';
  end if;
  return new;
end;
$function$;

revoke all on function private.prevent_profile_role_change() from public, anon, authenticated;

drop trigger if exists kalasetu_prevent_profile_role_change on public.profiles;
create trigger kalasetu_prevent_profile_role_change
before update of role on public.profiles
for each row
execute function private.prevent_profile_role_change();

create or replace function private.prevent_artisan_verification_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if (
    new.is_verified is distinct from old.is_verified
    or new.gi_tag_status is distinct from old.gi_tag_status
  ) and not private.is_admin() then
    raise exception 'Only an admin can change artisan verification flags.'
      using errcode = '42501';
  end if;
  return new;
end;
$function$;

revoke all on function private.prevent_artisan_verification_change() from public, anon, authenticated;

drop trigger if exists kalasetu_prevent_artisan_verification_change on public.artisans;
create trigger kalasetu_prevent_artisan_verification_change
before update of is_verified, gi_tag_status on public.artisans
for each row
execute function private.prevent_artisan_verification_change();

do $block$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.favorites'::regclass
      and conname = 'favorites_exactly_one_target'
  ) then
    alter table public.favorites
      add constraint favorites_exactly_one_target
      check ((product_id is not null) <> (artisan_id is not null))
      not valid;
  end if;
end;
$block$;

alter table public.favorites
  validate constraint favorites_exactly_one_target;

create unique index if not exists favorites_user_product_unique
  on public.favorites (user_id, product_id)
  where product_id is not null;

create unique index if not exists favorites_user_artisan_unique
  on public.favorites (user_id, artisan_id)
  where artisan_id is not null;

create or replace function private.refresh_product_fts()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.fts := pg_catalog.to_tsvector(
    'english'::pg_catalog.regconfig,
    coalesce(new.title, '') || ' ' || coalesce(new.description, '')
  );
  return new;
end;
$function$;

revoke all on function private.refresh_product_fts() from public, anon, authenticated;

drop trigger if exists kalasetu_refresh_product_fts on public.products;
create trigger kalasetu_refresh_product_fts
before insert or update on public.products
for each row
execute function private.refresh_product_fts();

update public.products
set fts = pg_catalog.to_tsvector(
  'english'::pg_catalog.regconfig,
  coalesce(title, '') || ' ' || coalesce(description, '')
)
where fts is distinct from pg_catalog.to_tsvector(
  'english'::pg_catalog.regconfig,
  coalesce(title, '') || ' ' || coalesce(description, '')
);

create index if not exists products_fts_idx
  on public.products using gin (fts);

drop policy if exists product_images_read_visible_products on public.product_images;
drop policy if exists product_images_read_active_products on public.product_images;
drop policy if exists product_images_read_owner_or_admin on public.product_images;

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

do $verify$
declare
  product_status_default text;
  favorites_constraint_valid boolean;
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.profiles'::regclass
      and tgname = 'kalasetu_prevent_profile_role_change'
      and not tgisinternal
  ) then
    raise exception 'Profile role protection trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.artisans'::regclass
      and tgname = 'kalasetu_prevent_artisan_verification_change'
      and not tgisinternal
  ) then
    raise exception 'Artisan verification protection trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'public.products'::regclass
      and tgname = 'kalasetu_refresh_product_fts'
      and not tgisinternal
  ) then
    raise exception 'Product full-text refresh trigger was not created.';
  end if;

  select column_default
  into product_status_default
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'products'
    and column_name = 'status';

  if product_status_default is null or product_status_default not like '%draft%' then
    raise exception 'New products do not default to draft.';
  end if;

  select convalidated
  into favorites_constraint_valid
  from pg_constraint
  where conrelid = 'public.favorites'::regclass
    and conname = 'favorites_exactly_one_target';

  if favorites_constraint_valid is distinct from true then
    raise exception 'Favorites target constraint is missing or not validated.';
  end if;

  if exists (
    select 1
    from public.favorites
    where (product_id is null) = (artisan_id is null)
  ) then
    raise exception 'Favorites contain rows with zero or two targets.';
  end if;

  if not exists (
    select 1 from pg_policy
    where polrelid = 'public.profiles'::regclass
      and polname = 'profiles_insert_self_customer_or_artisan'
  ) then
    raise exception 'Customer/artisan profile insert policy was not created.';
  end if;

  if not exists (
    select 1 from pg_policy
    where polrelid = 'public.product_images'::regclass
      and polname = 'product_images_read_active_products'
  ) or not exists (
    select 1 from pg_policy
    where polrelid = 'public.product_images'::regclass
      and polname = 'product_images_read_owner_or_admin'
  ) then
    raise exception 'Product image read policies were not created.';
  end if;
end;
$verify$;

commit;
