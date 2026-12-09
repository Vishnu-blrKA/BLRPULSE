-- ─────────────────────────────────────────────────────────────
-- BLRPULSE: starter list of trusted organisers (green tick on the site).
-- Run once in Supabase (SQL Editor), after verified.sql. Safe to run again.
-- Delete any line you don't want verified before running. You can also
-- add or remove names later at /admin → Organisers.
-- The names match organisers and companies on current listings.
-- ─────────────────────────────────────────────────────────────

insert into public.verified_organisers (key, name) values
  -- Government
  ('government of karnataka', 'Government of Karnataka'),
  ('ministry of defence government of india', 'Ministry of Defence, Government of India'),
  -- Universities and colleges
  ('iisc iit goa iit palakkad and iiit bangalore', 'IISc, IIT Goa, IIT Palakkad and IIIT Bangalore'),
  ('indian institute of management bangalore iimb', 'Indian Institute of Management Bangalore (IIMB)'),
  ('christ university', 'Christ University'),
  ('b m s college of engineering', 'B.M.S. College of Engineering'),
  ('reva university', 'REVA University'),
  ('ramaiah university of applied sciences', 'Ramaiah University of Applied Sciences'),
  ('coderit ramaiah institute of technology', 'CodeRIT, Ramaiah Institute of Technology'),
  ('rv institute of technology and management', 'RV Institute of Technology and Management'),
  ('cmr university city campus', 'CMR University, City Campus'),
  ('cmr university lakeside campus', 'CMR University, Lakeside Campus'),
  ('mahe bengaluru', 'MAHE Bengaluru'),
  ('faculty of engineering technology jain deemed to be university', 'Faculty of Engineering & Technology, JAIN (Deemed-to-be University)'),
  ('ibab institute of bioinformatics and applied biotechnology', 'IBAB (Institute of Bioinformatics and Applied Biotechnology)'),
  ('garden city university', 'Garden City University'),
  -- Official TEDx events
  ('tedxbangalore', 'TEDxBangalore'),
  ('tedxindiranagar', 'TEDxIndiranagar'),
  ('tedxchrist university kengeri', 'TEDxChrist University Kengeri'),
  -- Well-known communities and conferences
  ('gdg bangalore', 'GDG Bangalore'),
  ('gdg cloud bengaluru', 'GDG Cloud Bengaluru'),
  ('bangpypers bangalore python users group', 'BangPypers – Bangalore Python Users Group'),
  ('bangalore java user group', 'Bangalore Java User Group'),
  ('droidcon', 'droidcon'),
  ('wearedevelopers', 'WeAreDevelopers'),
  -- Companies hiring interns
  ('amazon', 'Amazon'),
  ('rubrik', 'Rubrik'),
  ('hackerrank', 'HackerRank'),
  ('groww', 'Groww'),
  ('paytm', 'Paytm'),
  ('zeta', 'Zeta'),
  ('hevo data', 'Hevo Data'),
  ('hcl', 'HCL'),
  ('devrev', 'DevRev'),
  ('fam', 'Fam'),
  -- Medical and industry bodies
  ('cardiological society of india csi', 'Cardiological Society of India (CSI)'),
  ('indian society for assisted reproduction isar', 'Indian Society for Assisted Reproduction (ISAR)'),
  ('international society of colo proctology iscp', 'International Society of Colo-Proctology (ISCP)'),
  ('karnataka arthroscopy society', 'Karnataka Arthroscopy Society'),
  ('imtma indian machine tool manufacturers association', 'IMTMA (Indian Machine Tool Manufacturers'' Association)'),
  ('procam international', 'Procam International')
on conflict (key) do nothing;
