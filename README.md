# BLRPULSE

A website where all of Bengaluru's tech events, internships, TEDx talks and wellness events are listed in one place, in English and Kannada. Live at https://blrpulse.vercel.app.

## How it's built

A **React** site (built with Vite) on **Vercel**, with listings stored in **Supabase**. Every push to `main` goes live automatically.

| Where | What it holds |
| --- | --- |
| `src/App.jsx`, `src/components/` | The page and its sections, cards and form |
| `src/admin/Admin.jsx` | The admin page at `/admin` for approving submissions |
| `src/i18n.js` | Every piece of site text, in English (`en`) and Kannada (`kn`) |
| `src/styles.css` | The styling |
| `src/lib/` | Supabase connection, filters, dates, the form-to-listing mapping |
| `supabase/schema.sql` | The database table and its security rules |
| `supabase/seed.sql` | The original listings, to load once (made by `npm run seed` from `data/`) |
| `supabase/upvotes.sql` | Upvotes on past events (organiser scores) and their rules |
| `supabase/verified.sql` | Verified organisers (green tick), managed at /admin → Organisers |
| `supabase/admin-tools.sql` | Admin helpers: add/remove admins from /admin → Admins, upvote numbers for the Overview |
| `supabase/functions/admin-users/` | Supabase Edge Function that creates username/password admins and resets their passwords (deployed in Supabase → Edge Functions; "Verify JWT" off, it checks admin access itself) |
| `supabase/sign-in-log.sql` | Sign-in history: every admin sign-in (who, when, how, device, IP), shown at /admin → Admins |
| `supabase/owner.sql` | Site owner role: only the owner can add, remove or reset admins and see the sign-in history (how to change the owner is in the file) |
| `scripts/update-listings.mjs` | The nightly update (job boards, TED, link checks) |
| `scripts/sources.json` | Which company job boards the nightly update checks |
| `legacy-*` | The old plain-HTML site, kept for reference |

All listings live in one Supabase table, `listings`. Each row has a `kind` (event, internship, wellness, talk), a `status` (published, pending, rejected, closed) and the listing itself as JSON in `data`. The public site only ever sees published rows.

## How listings stay up to date

- **The "List yours" form** saves a submission as *pending*. Approve, edit or reject it at **/admin** (sign in with a 6-digit code sent to your email; the email also has a sign-in link).
- **Every 6 hours** a GitHub Action (*Listing update*) looks for new listings:
  - **Events** from the Meetup groups and Luma city pages in `scripts/sources.json` (Bengaluru, in-person, next 90 days; Luma events only if they look tech-related).
  - **Internships** from company job boards, and **TEDx** talks from TED's directory.

  New finds are saved as *pending* for you to approve at /admin, so nothing goes live on its own. Internships taken off a job board are marked *closed*; changed TEDx dates are updated. The run's summary in the repo's **Actions** tab lists everything, including Apply links that look broken.

  To follow another Meetup group, add it to `meetup` in `scripts/sources.json` (the part after `meetup.com/` in its URL, and a display name).

## One-time setup

### 1. Supabase
1. Open your project → **SQL Editor** → paste all of `supabase/schema.sql` → **Run**.
2. New query → paste all of `supabase/seed.sql` → **Run**. This loads the current listings.
   Then the same for `supabase/upvotes.sql` (upvotes) `supabase/verified.sql` (green ticks) and `supabase/admin-tools.sql` (admin tools), and turn on **Authentication → Sign In / Providers → Allow anonymous sign-ins**, so visitors can upvote without an account.
3. **Authentication → URL Configuration**: set **Site URL** to `https://blrpulse.vercel.app` and add these **Redirect URLs**: `https://blrpulse.vercel.app/admin` and `http://localhost:5173/admin`.
4. **Authentication → Users → Add user → Send invitation** to your own email (the admin page never creates accounts by itself).
5. Make yourself an admin. In the SQL Editor run, with your email:
   ```sql
   insert into admins (user_id) select id from auth.users where email = 'you@example.com';
   ```

### 2. Keys
In Supabase → **Project Settings → API** you'll find the **Project URL**, the **anon public** key and the **service_role** key.

- The URL and the **anon** key are safe to be public (the security rules protect the data).
- The **service_role** key can do anything. Only ever paste it into GitHub secrets, never into the site, chat or a file in the repo.

| Where | Name | Value |
| --- | --- | --- |
| `.env.local` (your computer, copy `.env.example`) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Project URL, anon key |
| Vercel → project → Settings → Environment Variables (Production and Preview) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Project URL, anon key |
| GitHub → repo → Settings → Secrets and variables → Actions | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Project URL, service_role key |

After adding the Vercel variables, redeploy so the site picks them up.

### 3. Old settings you can remove
The old form used `GITHUB_SUBMIT_TOKEN` and `GITHUB_REPO` on Vercel. They're no longer used: delete them, and delete that token on GitHub (**Settings → Developer settings → Personal access tokens**).

## Working on it locally

```bash
npm install
npm run dev        # http://localhost:5173 (uses a copy of the old data if .env.local is missing)
npm run build      # what Vercel runs
```

Run the nightly update by hand (needs the two secrets in your shell):

```bash
node scripts/update-listings.mjs --dry                 # show what would change
node scripts/update-listings.mjs --dry --only=events   # just the event feeds
node scripts/update-listings.mjs         # make the changes
```
