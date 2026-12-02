-- ─────────────────────────────────────────────────────────────
-- BLRPULSE database. Run this once in Supabase: SQL Editor → New query → paste → Run.
--
-- One table, `listings`, holds every event, internship, wellness event and TEDx talk.
--   kind    'event' | 'internship' | 'wellness' | 'talk'
--   status  'published' (live) | 'pending' (waiting for review) | 'rejected' | 'closed'
--   data    the listing itself, same fields the site used before (name, startDate, venue, …)
--
-- Security (row level security):
--   • Anyone can read published listings.
--   • Anyone can submit a listing, but only as 'pending' from the form, and it's validated.
--   • Only people in the `admins` table can see pending ones, approve, edit or delete.
-- ─────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

create table if not exists public.listings (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('event', 'internship', 'wellness', 'talk')),
  status       text not null default 'pending' check (status in ('published', 'pending', 'rejected', 'closed')),
  data         jsonb not null,
  source       text not null default 'form',
  submitted_at timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists listings_status_kind on public.listings (status, kind);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- True when the signed-in user is an admin.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Keep updated_at fresh.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists listings_touch on public.listings;
create trigger listings_touch before update on public.listings
  for each row execute function public.touch_updated_at();

-- Check form submissions from the public (admins and the nightly job skip this).
create or replace function public.check_submission()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  title text := coalesce(new.data->>'name', new.data->>'role', '');
  link  text := coalesce(new.data->>'applyLink', '');
begin
  -- Skip checks for admins, the nightly job (service role) and the SQL Editor / seed (direct sessions).
  if public.is_admin() or coalesce(auth.jwt() ->> 'role', '') = 'service_role' or session_user <> 'authenticator' then
    return new;
  end if;
  if new.status <> 'pending' or new.source <> 'form' then
    raise exception 'Submissions must be pending form entries';
  end if;
  if length(title) < 3 or length(title) > 140 then raise exception 'Title must be 3 to 140 characters'; end if;
  if link !~* '^https?://[^\s]+\.[^\s]+$' or length(link) > 400 then raise exception 'A valid http(s) link is required'; end if;
  if length(coalesce(new.data->>'description', '')) not between 10 and 500 then raise exception 'Description must be 10 to 500 characters'; end if;
  if pg_column_size(new.data) > 4000 then raise exception 'Submission is too large'; end if;
  return new;
end $$;
drop trigger if exists listings_check on public.listings;
create trigger listings_check before insert on public.listings
  for each row execute function public.check_submission();

-- Row level security
alter table public.listings enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "read published"      on public.listings;
drop policy if exists "submit pending"      on public.listings;
drop policy if exists "admins insert"       on public.listings;
drop policy if exists "admins update"       on public.listings;
drop policy if exists "admins delete"       on public.listings;
drop policy if exists "admins see own row"  on public.admins;

create policy "read published" on public.listings for select
  using (status = 'published' or public.is_admin());
create policy "submit pending" on public.listings for insert to anon, authenticated
  with check (status = 'pending' and source = 'form');
create policy "admins insert" on public.listings for insert to authenticated
  with check (public.is_admin());
create policy "admins update" on public.listings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins delete" on public.listings for delete to authenticated
  using (public.is_admin());
create policy "admins see own row" on public.admins for select to authenticated
  using (user_id = auth.uid());
