-- ─────────────────────────────────────────────────────────────
-- BLRPULSE site owner. Run once in Supabase (SQL Editor), after admin-tools.sql and sign-in-log.sql.
--
-- The owner is an admin who can also manage other admins: add, remove, reset passwords,
-- create username accounts, and see the sign-in history. Other admins can only work on
-- listings and organisers (and change their own password).
--
-- When first run, whoever is an admin at that moment becomes the owner (the site's creator).
-- To change the owner later, in the SQL Editor:
--   update public.admins set is_owner = (user_id = (select id from auth.users where email = 'new-owner@example.com'));
-- Safe to run again.
-- ─────────────────────────────────────────────────────────────

alter table public.admins add column if not exists is_owner boolean not null default false;
update public.admins set is_owner = true where not exists (select 1 from public.admins where is_owner);

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and is_owner);
$$;
grant execute on function public.is_owner() to authenticated;

-- Only the owner can see the sign-in history.
drop policy if exists "admins read sign-ins" on public.admin_sign_ins;
drop policy if exists "owner reads sign-ins" on public.admin_sign_ins;
create policy "owner reads sign-ins" on public.admin_sign_ins for select to authenticated
  using (public.is_owner());

-- Admin management: owner only.
create or replace function public.list_admins()
returns table (email text, status text, since timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_owner() then raise exception 'Only the site owner can manage admins'; end if;
  return query
    select u.email::text, case when a.is_owner then 'owner' else 'admin' end, u.created_at
      from public.admins a join auth.users u on u.id = a.user_id
    union all
    select i.email, 'invited'::text, i.invited_at from public.admin_invites i
    order by 2 desc, 1;
end $$;

create or replace function public.add_admin(new_email text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare
  e   text := lower(trim(new_email));
  uid uuid;
begin
  if not public.is_owner() then raise exception 'Only the site owner can add admins'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That email doesn''t look right'; end if;
  select id into uid from auth.users
    where lower(email) = e and coalesce(is_anonymous, false) = false limit 1;
  if uid is not null then
    insert into public.admins (user_id) values (uid) on conflict do nothing;
    return 'added';
  end if;
  insert into public.admin_invites (email) values (e) on conflict do nothing;
  return 'invited';
end $$;

create or replace function public.remove_admin(old_email text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare
  e   text := lower(trim(old_email));
  uid uuid;
begin
  if not public.is_owner() then raise exception 'Only the site owner can remove admins'; end if;
  delete from public.admin_invites where email = e;
  if found then return 'invite removed'; end if;
  select id into uid from auth.users where lower(email) = e limit 1;
  if uid is null then raise exception 'No admin with that email'; end if;
  if uid = auth.uid() then raise exception 'You can''t remove yourself'; end if;
  if exists (select 1 from public.admins where user_id = uid and is_owner) then raise exception 'The owner can''t be removed'; end if;
  delete from public.admins where user_id = uid;
  return 'removed';
end $$;
