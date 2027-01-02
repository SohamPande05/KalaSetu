-- Step 9 for the existing KalaSetu schema; review and run in the Supabase SQL Editor
-- AFTER step-4-product-media.sql, step-6-product-persistence.sql, and step-8-buyer-discovery.sql.
--
-- Goals:
--   1. Buyers (authenticated) can send inquiries ONLY about active products belonging
--      to the target artisan.
--   2. Only inquiry participants (customer_id or artisan_id) or admins can read rows.
--   3. Artisans can mark inquiries read and send a reply WITHOUT altering protected
--      ownership/identity fields (customer_id, artisan_id, product_id, message, created_at).
--   4. Unauthenticated (anon) users have zero access to inquiries.

begin;

alter table public.inquiries
  add column if not exists artisan_reply text,
  add column if not exists replied_at timestamptz;

alter table public.inquiries enable row level security;

revoke all on table public.inquiries from anon;
grant select, insert, update on table public.inquiries to authenticated;

-- Enforce immutable identity/ownership columns and buyer message integrity.
create or replace function private.protect_inquiry_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if private.is_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
    or new.customer_id is distinct from old.customer_id
    or new.artisan_id is distinct from old.artisan_id
    or new.product_id is distinct from old.product_id
    or new.message is distinct from old.message
    or new.created_at is distinct from old.created_at then
    raise exception 'Inquiry identity fields and original buyer message cannot be changed.'
      using errcode = '42501';
  end if;

  if (select auth.uid()) is distinct from old.artisan_id then
    raise exception 'Only the recipient artisan can respond to or update an inquiry.'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function private.protect_inquiry_update() from public, anon, authenticated;

drop trigger if exists kalasetu_protect_inquiry_update on public.inquiries;
create trigger kalasetu_protect_inquiry_update
before update on public.inquiries
for each row
execute function private.protect_inquiry_update();

-- Strict participant-only RLS policies
drop policy if exists inquiries_read_participants on public.inquiries;
create policy inquiries_read_participants
on public.inquiries
for select
to authenticated
using (
  customer_id = (select auth.uid())
  or artisan_id = (select auth.uid())
  or (select private.is_admin())
);

drop policy if exists inquiries_insert_customer on public.inquiries;
create policy inquiries_insert_customer
on public.inquiries
for insert
to authenticated
with check (
  customer_id = (select auth.uid())
  and customer_id <> artisan_id
  and status = 'new'::public.inquiry_status
  and artisan_reply is null
  and replied_at is null
  and char_length(btrim(message)) between 1 and 1000
  and (
    product_id is null
    or exists (
      select 1
      from public.products p
      where p.id = inquiries.product_id
        and p.artisan_id = inquiries.artisan_id
        and p.status = 'active'::public.product_status
    )
  )
);

drop policy if exists inquiries_update_artisan on public.inquiries;
create policy inquiries_update_artisan
on public.inquiries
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

-- Verification checks
do $verify$
begin
  if not exists (
    select 1 from pg_catalog.pg_trigger
    where tgrelid = 'public.inquiries'::regclass
      and tgname = 'kalasetu_protect_inquiry_update'
      and not tgisinternal
  ) then
    raise exception 'Inquiry protection trigger was not created.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.inquiries'::regclass
      and polname = 'inquiries_read_participants'
  ) or not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.inquiries'::regclass
      and polname = 'inquiries_insert_customer'
  ) or not exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'public.inquiries'::regclass
      and polname = 'inquiries_update_artisan'
  ) then
    raise exception 'One or more inquiry RLS policies were not created.';
  end if;
end;
$verify$;

commit;
