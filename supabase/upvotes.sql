-- ─────────────────────────────────────────────────────────────
-- BLRPULSE upvotes. Run once in Supabase (SQL Editor), after schema.sql.
--
-- People upvote past events ("was it well run?"). Each organiser's score is the
-- total of upvotes across their events; the site adds those up.
--   • One upvote per person per event (guests get an anonymous sign-in).
--   • Only published events, TEDx talks and wellness events, once they've started.
--   • Who voted stays private; only the totals are public.
-- Safe to run again.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.upvotes (
  listing_id uuid not null references public.listings (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (listing_id, user_id)
);
alter table public.upvotes enable row level security;

-- True when a listing can be upvoted: published, an event of some kind, and already started (Bengaluru time).
create or replace function public.can_upvote(lid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.listings l
    where l.id = lid
      and l.status = 'published'
      and l.kind in ('event', 'talk', 'wellness')
      and (l.data->>'startDate') ~ '^\d{4}-\d{2}-\d{2}$'
      and (l.data->>'startDate')::date <= (now() at time zone 'Asia/Kolkata')::date
  );
$$;

drop policy if exists "see own upvotes"       on public.upvotes;
drop policy if exists "add own upvote"        on public.upvotes;
drop policy if exists "remove own upvote"     on public.upvotes;
drop policy if exists "admins remove upvotes" on public.upvotes;

create policy "see own upvotes" on public.upvotes for select to authenticated
  using (user_id = auth.uid());
create policy "add own upvote" on public.upvotes for insert to authenticated
  with check (user_id = auth.uid() and public.can_upvote(listing_id));
create policy "remove own upvote" on public.upvotes for delete to authenticated
  using (user_id = auth.uid());
create policy "admins remove upvotes" on public.upvotes for delete to authenticated
  using (public.is_admin());

-- Upvote totals per listing, for everyone to read (no voter details).
create or replace function public.upvote_totals()
returns table (listing_id uuid, votes bigint)
language sql stable security definer set search_path = public as $$
  select u.listing_id, count(*)
  from public.upvotes u join public.listings l on l.id = u.listing_id
  where l.status = 'published'
  group by u.listing_id;
$$;
revoke all on function public.upvote_totals() from public;
grant execute on function public.upvote_totals() to anon, authenticated;
