-- ─────────────────────────────────────────────────────────────
-- BLRPULSE admin tools. Run once in Supabase (SQL Editor), after schema.sql and upvotes.sql.
--
--   • Admins can read all upvotes (for the Overview numbers).
--   • Admins can add and remove other admins from /admin → Admins:
--       - someone who already has an account is made an admin straight away;
--       - anyone else is "invited": the first time they sign in with an email code,
--         their account is created and they become an admin.
--   • You can't remove yourself or the last admin.
-- Safe to run again.
-- ─────────────────────────────────────────────────────────────

drop policy if exists "admins read upvotes" on public.upvotes;
create policy "admins read upvotes" on public.upvotes for select to authenticated
  using (public.is_admin());

-- Emails invited to be admins who haven't signed in yet. Only reachable through the functions below.
create table if not exists public.admin_invites (
  email      text primary key,
  invited_at timestamptz not null default now(),
  invited_by uuid default auth.uid()
);
alter table public.admin_invites enable row level security;

-- Everyone with admin access, plus open invites.
create or replace function public.list_admins()
returns table (email text, status text, since timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select u.email::text, 'admin'::text, u.created_at
      from public.admins a join auth.users u on u.id = a.user_id
    union all
    select i.email, 'invited'::text, i.invited_at from public.admin_invites i
    order by 2, 1;
end $$;

create or replace function public.add_admin(new_email text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare
  e   text := lower(trim(new_email));
  uid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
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
  if not public.is_admin() then raise exception 'Admins only'; end if;
  delete from public.admin_invites where email = e;
  if found then return 'invite removed'; end if;
  select id into uid from auth.users where lower(email) = e limit 1;
  if uid is null then raise exception 'No admin with that email'; end if;
  if uid = auth.uid() then raise exception 'You can''t remove yourself'; end if;
  if (select count(*) from public.admins) <= 1 then raise exception 'You can''t remove the last admin'; end if;
  delete from public.admins where user_id = uid;
  return 'removed';
end $$;

revoke all on function public.list_admins() from public, anon;
revoke all on function public.add_admin(text) from public, anon;
revoke all on function public.remove_admin(text) from public, anon;
grant execute on function public.list_admins() to authenticated;
grant execute on function public.add_admin(text) to authenticated;
grant execute on function public.remove_admin(text) to authenticated;

-- The sign-in page asks this before sending a code, so invited people can create their account.
create or replace function public.is_invited_admin(check_email text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_invites where email = lower(trim(check_email)));
$$;
grant execute on function public.is_invited_admin(text) to anon, authenticated;

-- When an invited person's account is created, make them an admin and clear the invite.
create or replace function public.claim_admin_invite()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is not null and exists (select 1 from public.admin_invites where email = lower(new.email)) then
    insert into public.admins (user_id) values (new.id) on conflict do nothing;
    delete from public.admin_invites where email = lower(new.email);
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_claim_admin on auth.users;
create trigger on_auth_user_claim_admin after insert on auth.users
  for each row execute function public.claim_admin_invite();
