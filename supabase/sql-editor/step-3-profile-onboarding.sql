-- Step 3 for the existing KalaSetu schema; review and run in the Supabase SQL Editor.
-- Do not run this on an empty database or add a service-role key to the app.

begin;

do $check_admin_helper$
begin
  if pg_catalog.to_regprocedure('private.is_admin()') is null then
    raise exception 'Expected private.is_admin() to exist before applying this patch.';
  end if;
end;
$check_admin_helper$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  requested_role text;
  requested_name text;
  requested_phone text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'customer');
  if requested_role not in ('customer', 'artisan') then
    raise exception 'Unsupported self-service profile role.'
      using errcode = '22023';
  end if;

  requested_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), '');
  requested_phone := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'phone_number'), '');

  if requested_phone is not null and requested_phone !~ '^[0-9]{10}$' then
    raise exception 'Phone number must contain 10 digits.'
      using errcode = '22023';
  end if;

  insert into public.profiles (id, role, full_name, phone_number)
  values (
    new.id,
    requested_role::public.user_role,
    requested_name,
    requested_phone
  )
  on conflict (id) do nothing;

  return new;
end;
$function$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists kalasetu_handle_new_auth_user on auth.users;
create trigger kalasetu_handle_new_auth_user
after insert on auth.users
for each row
execute function public.handle_new_auth_user();

insert into public.profiles (id, role, full_name)
select
  u.id,
  case
    when u.raw_user_meta_data ->> 'role' = 'artisan' then 'artisan'::public.user_role
    else 'customer'::public.user_role
  end,
  nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;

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
    or new.community_members is distinct from old.community_members
  ) and not private.is_admin() then
    raise exception 'Only an admin can change artisan verification and community fields.'
      using errcode = '42501';
  end if;
  return new;
end;
$function$;

revoke all on function private.prevent_artisan_verification_change() from public, anon, authenticated;

drop trigger if exists kalasetu_prevent_artisan_verification_change on public.artisans;
create trigger kalasetu_prevent_artisan_verification_change
before update of is_verified, gi_tag_status, community_members on public.artisans
for each row
execute function private.prevent_artisan_verification_change();

alter table public.artisans enable row level security;
grant insert on table public.artisans to authenticated;

drop policy if exists artisans_insert_self_artisan on public.artisans;
create policy artisans_insert_self_artisan
on public.artisans
for insert
to authenticated
with check (
  id = (select auth.uid())
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'artisan'::public.user_role
  )
  and is_verified = false
  and gi_tag_status = false
  and community_members = 1
);

drop policy if exists artisans_insert_self_artisan_guard on public.artisans;
create policy artisans_insert_self_artisan_guard
on public.artisans
as restrictive
for insert
to authenticated
with check (
  id = (select auth.uid())
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'artisan'::public.user_role
  )
  and is_verified = false
  and gi_tag_status = false
  and community_members = 1
);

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

do $verify$
begin
  if exists (
    select 1
    from auth.users u
    left join public.profiles p on p.id = u.id
    where p.id is null
  ) then
    raise exception 'One or more Auth users still have no profile.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid = 'auth.users'::regclass
      and tgname = 'kalasetu_handle_new_auth_user'
      and not tgisinternal
  ) then
    raise exception 'The Auth profile trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid = 'public.profiles'::regclass
      and tgname = 'kalasetu_prevent_profile_role_change'
      and not tgisinternal
  ) then
    raise exception 'Profile role protection trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid = 'public.artisans'::regclass
      and tgname = 'kalasetu_prevent_artisan_verification_change'
      and not tgisinternal
  ) then
    raise exception 'Artisan verification protection trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.artisans'::regclass
      and polname = 'artisans_insert_self_artisan_guard'
      and polpermissive = false
  ) then
    raise exception 'The restrictive artisan ownership policy was not created.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.categories'::regclass
      and polname = 'categories_public_read'
  ) or not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.regions'::regclass
      and polname = 'regions_public_read'
  ) then
    raise exception 'Public lookup read policies were not created.';
  end if;
end;
$verify$;

commit;
