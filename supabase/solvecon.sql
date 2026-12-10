-- ─────────────────────────────────────────────────────────────
-- BLRPULSE: add SolveCon × MVIT (12 Dec 2026) to the events list.
-- Run once in Supabase (SQL Editor). Safe to run again: it won't add a second copy.
-- ─────────────────────────────────────────────────────────────

insert into public.listings (kind, status, source, data)
select 'event', 'published', 'admin', jsonb_build_object(
  'name',        'SolveCon × MVIT',
  'type',        'Conference',
  'startDate',   '2026-12-12',
  'time',        '9:00 AM – 2:00 PM',
  'venue',       'Sir M. Visvesvaraya Institute of Technology',
  'area',        'Hunasamaranahalli',
  'organiser',   'Reap Benefit',
  'company',     'Sir M. Visvesvaraya Institute of Technology',
  'applyLink',   'https://wa.me/918095500118?text=solveconblr',
  'description', 'Own your change: India''s largest gathering of problem solvers, coming together to discover, connect and make things happen. Meet people, share your talent, solve real problems and learn something new, all in one day. A mela with stalls, games and activities all day, two slots of Connection Corner, SolverJam and Adda, and a Kala Collective performance to close. Register on WhatsApp. Want to volunteer? Fill the form at https://shorturl.at/VFm0q (certificates provided).',
  'tags',        jsonb_build_array('changemakers', 'problem solving', 'community', 'students', 'mela'),
  'branches',    jsonb_build_array('CS & IT', 'Electronics', 'Electrical', 'Mechanical', 'Civil', 'Biotech', 'Aerospace', 'Chemical', 'Medical')
)
where not exists (
  select 1 from public.listings where kind = 'event' and data->>'name' = 'SolveCon × MVIT' and data->>'startDate' = '2026-12-12'
);
