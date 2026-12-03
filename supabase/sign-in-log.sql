-- ─────────────────────────────────────────────────────────────
-- BLRPULSE sign-in history. Run once in Supabase (SQL Editor), after schema.sql.
--
-- Every time someone signs in with a password or an email code, a row is added to
-- admin_sign_ins: who, when, how, from which IP address and browser. Anonymous guest
-- sign-ins (from upvoting) are not recorded. Only admins can read the history.
-- Logging can never block a sign-in: if it fails, the sign-in still goes through.
-- Safe to run again.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.admin_sign_ins (
  id           bigint generated always as identity primary key,
  user_id      uuid,
  email        text not null,
  method       text not null,          -- 'password', 'otp' (email code), 'magiclink' (email link)…
  signed_in_at timestamptz not null default now(),
  ip           text,
  user_agent   text,
  was_admin    boolean not null default false
);
create index if not exists admin_sign_ins_time on public.admin_sign_ins (signed_in_at desc);
alter table public.admin_sign_ins enable row level security;

drop policy if exists "admins read sign-ins" on public.admin_sign_ins;
create policy "admins read sign-ins" on public.admin_sign_ins for select to authenticated
  using (public.is_admin());

-- Supabase adds a row to auth.mfa_amr_claims for each new sign-in (not for token refreshes).
create or replace function public.log_sign_in()
returns trigger language plpgsql security definer set search_path = public, auth as $$
declare
  s auth.sessions%rowtype;
  u auth.users%rowtype;
begin
  if new.authentication_method = 'anonymous' then return new; end if;
  select * into s from auth.sessions where id = new.session_id;
  select * into u from auth.users where id = s.user_id;
  if u.id is null or coalesce(u.is_anonymous, false) then return new; end if;
  insert into public.admin_sign_ins (user_id, email, method, signed_in_at, ip, user_agent, was_admin)
  values (u.id, u.email, new.authentication_method, new.created_at, host(s.ip), s.user_agent,
          exists (select 1 from public.admins where user_id = u.id));
  return new;
exception when others then
  return new;
end $$;

drop trigger if exists on_sign_in_log on auth.mfa_amr_claims;
create trigger on_sign_in_log after insert on auth.mfa_amr_claims
  for each row execute function public.log_sign_in();
