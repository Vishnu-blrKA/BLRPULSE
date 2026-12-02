// Nightly listing update for BLRPULSE.
//
//   node scripts/update-listings.mjs          → updates the data files and writes a report
//   node scripts/update-listings.mjs --dry    → only prints what would change
//
// What it does:
//   1. Internships: checks the company job boards in scripts/sources.json for Bangalore
//      intern postings. Adds new ones; removes listed ones the board no longer shows.
//   2. TEDx: reads TED's official event directory for public Bengaluru TEDx events.
//      Adds new ones; updates dates TED has changed; removes ones TED made private.
//   3. Links: checks every other Apply link and reports ones that look broken.
// Nothing goes live from here: the GitHub Action turns the changes into a pull request.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { readData, writeData, todayIST } from "./lib/data.mjs";

const DRY = process.argv.includes("--dry");
const UA = { "User-Agent": "BLRPULSE-listings-bot (+https://blrpulse.vercel.app)" };
const TODAY = todayIST();
const report = { added: [], removed: [], changed: [], links: [], warnings: [] };

async function getJSON(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return r.json();
}
async function getText(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return r.text();
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

// ─── 1. Internships ─────────────────────────────────────────
const INTERN = /\bintern(s|ship|ships)?\b/i;
const BANGALORE = /bengaluru|bangalore/i;

function guessField(title) {
  const t = title.toLowerCase();
  if (/security/.test(t)) return "Security";
  if (/\b(data|ml|machine learning|ai|research|analytics|scientist)\b/.test(t)) return "Data & AI";
  if (/design|ui\/ux|\bux\b/.test(t)) return "Design";
  if (/product|program|project/.test(t)) return "Product";
  if (/marketing|content|brand|social|growth|communication/.test(t)) return "Content & Marketing";
  if (/\bhr\b|people|talent|recruit|learning/.test(t)) return "HR & People";
  if (/finance|account|audit|legal/.test(t)) return "Finance & Legal";
  if (/engineer|developer|\bsde\b|software|backend|frontend|full.?stack|mobile|android|ios|devops|\bqa\b|test/.test(t)) return "Software Engineering";
  return "Other";
}
function normaliseMode(m) {
  const t = String(m || "").toLowerCase();
  if (t.includes("remote")) return "Remote";
  if (t.includes("hybrid")) return "Hybrid";
  if (t.includes("site") || t.includes("office")) return "Onsite";
  return "Not stated";
}

// Returns { company, board, postings: [{id, title, location, url, mode}] } per board; null on failure.
async function fetchBoard(kind, slug) {
  try {
    if (kind === "greenhouse") {
      const d = await getJSON(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
      return d.jobs.map((j) => ({ id: String(j.id), title: j.title, location: j.location?.name || "", url: j.absolute_url, mode: "" }));
    }
    if (kind === "lever") {
      const d = await getJSON(`https://api.lever.co/v0/postings/${slug}?mode=json`);
      return d.map((j) => ({ id: j.id, title: j.text, location: (j.categories?.allLocations || [j.categories?.location]).join(", "), url: j.hostedUrl, mode: j.workplaceType || "" }));
    }
    if (kind === "ashby") {
      const d = await getJSON(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
      return d.jobs.map((j) => ({ id: j.id, title: j.title, location: [j.location, ...(j.secondaryLocations || []).map((x) => x.location)].join(", "), url: j.jobUrl, mode: j.workplaceType || "" }));
    }
  } catch (e) {
    return null;
  }
}

// The posting id inside an Apply link (Greenhouse numeric id, or Lever/Ashby UUID).
function postingIdFromLink(link) {
  const uuid = link.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  if (uuid) return uuid[0].toLowerCase();
  const num = link.match(/(?:gh_jid=|jobs\/|job\.)(\d{6,})/);
  return num ? num[1] : null;
}

async function updateInternships() {
  const sources = JSON.parse(readFileSync("scripts/sources.json", "utf8"));
  const { header, items } = readData("internships");
  const listedIds = new Map(items.map((it) => [postingIdFromLink(it.applyLink || ""), it]));
  const seenIds = new Set(); // posting ids still live on a board we fetched
  const fetchedCompanies = new Set(); // display names of companies whose board loaded
  const toAdd = [];

  for (const kind of ["greenhouse", "lever", "ashby"]) {
    for (const [slug, company] of Object.entries(sources[kind] || {})) {
      const postings = await fetchBoard(kind, slug);
      await sleep(250);
      if (!postings) continue; // board unavailable: never treat that as "closed"
      fetchedCompanies.add(company);
      for (const p of postings) {
        const id = String(p.id).toLowerCase();
        seenIds.add(id);
        if (!INTERN.test(p.title) || !BANGALORE.test(p.location)) continue;
        if (listedIds.has(id) || toAdd.some((x) => x._id === id)) continue;
        toAdd.push({
          _id: id,
          role: p.title.trim(),
          company,
          field: guessField(p.title),
          mode: normaliseMode(p.mode),
          area: "Bengaluru",
          stipend: "Stipend not listed on the posting",
          duration: "Duration not listed on the posting",
          eligibility: "See the posting for requirements",
          skills: [],
          applyLink: p.url,
          description: `An internship at ${company} in Bengaluru. See the posting for details.`,
          source: `${kind} job board`,
          addedOn: TODAY,
        });
      }
    }
  }

  // Remove listed internships whose posting has disappeared from a board that loaded fine.
  const kept = items.filter((it) => {
    const id = postingIdFromLink(it.applyLink || "");
    if (!id || !fetchedCompanies.has(it.company) || seenIds.has(id)) return true;
    report.removed.push(`Internship: **${it.role}** at ${it.company} — no longer on ${it.company}'s job board`);
    return false;
  });
  for (const a of toAdd) {
    delete a._id;
    report.added.push(`Internship: **${a.role}** at ${a.company} — [posting](${a.applyLink})`);
  }
  const next = [...kept, ...toAdd];
  if (!DRY && (toAdd.length || kept.length !== items.length)) writeData("internships", header, next);
}

// ─── 2. TEDx ────────────────────────────────────────────────
const tedNext = (html) => {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]).props.pageProps : null;
};
// TED stores times in UTC; listings use the Bengaluru date.
const istDate = (iso) => new Date(new Date(iso).getTime() + 330 * 60000).toISOString().slice(0, 10);

async function updateTalks() {
  const { header, items } = readData("talks");
  const byId = new Map(items.map((t) => [(t.applyLink || "").match(/events\/(\d+)/)?.[1], t]));
  const found = [];
  for (let page = 1; page <= 60; page++) {
    let pp;
    try { pp = tedNext(await getText(`https://www.ted.com/tedx/events?page=${page}`)); } catch (e) { report.warnings.push(`TED listing page ${page} failed: ${e.message}`); break; }
    const dir = pp?.directory;
    if (!dir?.events) break;
    for (const ev of dir.events) if (BANGALORE.test(ev.venue?.city || "")) found.push(ev);
    if (!dir.pageInfo?.hasNextPage) break;
    await sleep(300);
  }
  if (!found.length) { report.warnings.push("TED listing returned no Bengaluru events; TEDx left unchanged."); return; }

  let changed = false;
  const next = items.slice();
  for (const ev of found) {
    const existing = byId.get(ev.id);
    const publicEvent = !/youth/i.test(ev.licenseLabel || "") && !/invite/i.test(ev.availability || "");
    if (existing) {
      const d = istDate(ev.beginAt);
      if (existing.startDate !== d) {
        report.changed.push(`TEDx: **${existing.name}** moved from ${existing.startDate} to ${d}`);
        existing.startDate = d;
        changed = true;
      }
      continue;
    }
    if (!publicEvent) continue;
    let detail;
    try { detail = tedNext(await getText(`https://www.ted.com/tedx/events/${ev.id}`))?.detail?.event; } catch (e) { report.warnings.push(`TEDx ${ev.title}: ${e.message}`); continue; }
    await sleep(300);
    if (!detail || detail.isPrivate) continue;
    const v = detail.venue || {};
    const venue = [v.name, v.address1].filter(Boolean).join(", ") || "Venue on the TED event page";
    const entry = {
      name: detail.title,
      organiser: detail.groupName,
      type: "TEDx",
      startDate: istDate(detail.beginAt),
      venue,
      area: v.address2 || v.city || "Bengaluru",
      ...(venue.startsWith("Venue on") ? { venueTBA: true } : {}),
      applyLink: `https://www.ted.com/tedx/events/${ev.id}`,
      description: detail.theme ? `Theme: “${clean(detail.theme)}”.` : "An independently organised TEDx event, open to the public.",
      tags: [String(detail.licenseLabel || "tedx").toLowerCase()],
      source: "ted.com",
      addedOn: TODAY,
    };
    next.push(entry);
    report.added.push(`TEDx: **${entry.name}** on ${entry.startDate} — [TED page](${entry.applyLink})`);
    changed = true;
  }
  if (!DRY && changed) writeData("talks", header, next);
}

// ─── 3. Link check ──────────────────────────────────────────
async function checkLinks() {
  const links = [];
  for (const key of ["events", "wellness", "internships", "talks"]) {
    for (const it of readData(key).items) {
      const url = it.applyLink;
      if (!url || /ted\.com|greenhouse\.io|lever\.co|ashbyhq\.com/.test(url)) continue; // checked above
      links.push({ url, label: it.name || `${it.role} at ${it.company}` });
    }
  }
  const queue = links.slice();
  async function worker() {
    while (queue.length) {
      const { url, label } = queue.shift();
      try {
        const r = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
        if (r.status === 404 || r.status === 410) report.links.push(`**${label}** — page not found (${r.status}): ${url}`);
      } catch (e) {
        report.links.push(`**${label}** — couldn't reach the page (${e.name === "TimeoutError" ? "timed out" : "network error"}): ${url}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
}

// ─── Run ────────────────────────────────────────────────────
await updateInternships();
await updateTalks();
await checkLinks();

const lines = [`Nightly listing update for ${TODAY}.`, ""];
const section = (title, arr) => { if (arr.length) lines.push(`### ${title}`, ...arr.map((x) => `- ${x}`), ""); };
section("Added", report.added);
section("Removed", report.removed);
section("Changed", report.changed);
section("Apply links that look broken (not changed — please check)", report.links);
section("Warnings", report.warnings);
lines.push("Merging this pull request puts the changes live. Close it to skip them.");
const body = lines.join("\n");
console.log(body);

const hasChanges = report.added.length + report.removed.length + report.changed.length > 0;
if (!DRY) writeFileSync(".listings-report.md", body);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${hasChanges}\nsummary=${report.added.length} added, ${report.removed.length} removed, ${report.changed.length} changed\n`);
