-- ─────────────────────────────────────────────────────────────
-- BLRPULSE verified organisers. Run once in Supabase (SQL Editor), after schema.sql.
--
-- Organisers and companies an admin has checked get a green tick on the site.
-- `key` is the name simplified (lowercase, letters and numbers only), the same
-- way the site compares names, so small spelling differences still match.
--   • Everyone can read the list.
--   • Only admins can add or remove names (at /admin → Organisers).
-- Safe to run again.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.verified_organisers (
  key         text primary key,
  name        text not null,
  verified_at timestamptz not null default now()
);
alter table public.verified_organisers enable row level security;

drop policy if exists "anyone reads verified"    on public.verified_organisers;
drop policy if exists "admins add verified"      on public.verified_organisers;
drop policy if exists "admins remove verified"   on public.verified_organisers;

create policy "anyone reads verified" on public.verified_organisers for select to anon, authenticated
  using (true);
create policy "admins add verified" on public.verified_organisers for insert to authenticated
  with check (public.is_admin());
create policy "admins remove verified" on public.verified_organisers for delete to authenticated
  using (public.is_admin());
