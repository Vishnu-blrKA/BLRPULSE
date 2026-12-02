# BLRPULSE

A website where all of Bengaluru's tech events, internships, TEDx talks and wellness events are listed in one place. Live at https://blrpulse.vercel.app.

## How it's built

A plain HTML, CSS and JavaScript site hosted on Vercel. Every push to `main` goes live automatically.

| File | What it holds |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The page, its styling and its behaviour |
| `events.js`, `internships.js`, `wellness.js`, `talks.js` | The listings (plain data, safe to edit by hand) |
| `api/submit.js` | Receives the "List yours" form and files it as a GitHub issue |
| `scripts/update-listings.mjs` | The nightly update (job boards, TED, link checks) |
| `scripts/sources.json` | Which company job boards the nightly update checks |
| `scripts/add-submission.mjs` | Turns an approved submission into a listing |
| `.github/workflows/` | The two GitHub Actions that run the scripts |

## How listings stay up to date

**Every night (3:00 AM IST)** the *Nightly listing update* action:
- checks the company job boards in `scripts/sources.json` for Bangalore internships, adding new ones and removing closed ones;
- reads TED's event directory for new public Bengaluru TEDx events and changed dates;
- checks every other Apply link and lists any that look broken.

If anything changed, it opens (or updates) one pull request called **Listing update**. Merge it to publish; close it to skip. Run it any time from the repo's **Actions** tab → *Nightly listing update* → **Run workflow**.

**When someone submits the "List yours" form**, it becomes a GitHub issue labelled `submission`. Check the details, fix the JSON block in the issue if needed, then add the `approved` label. A pull request appears; merge it to publish.

## One-time setup

1. **Let the actions open pull requests.** On GitHub: repo **Settings → Actions → General → Workflow permissions** → tick **Allow GitHub Actions to create and approve pull requests** → **Save**.
2. **Connect the form to GitHub.**
   1. On GitHub: your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   2. Name it `blrpulse-submissions`, pick an expiry, set **Repository access → Only select repositories → BLRPULSE**.
   3. Under **Repository permissions**, set **Issues** to **Read and write**. Leave everything else as is. Generate it and copy it.
   4. On Vercel: the `blrpulse` project → **Settings → Environment Variables** → add `GITHUB_SUBMIT_TOKEN` (paste the token) and `GITHUB_REPO` with the value `Vishnu-blrKA/BLRPULSE`, for Production.
   5. **Deployments** → latest → **Redeploy**, so the form picks up the token.

Until step 2 is done, the form politely says submissions aren't switched on yet.

## Running the update by hand

```bash
node scripts/update-listings.mjs --dry   # show what would change
node scripts/update-listings.mjs         # change the data files
```
