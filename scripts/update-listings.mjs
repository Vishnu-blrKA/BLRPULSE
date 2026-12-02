// Nightly listing update for BLRPULSE, against the Supabase `listings` table.
//
//   node scripts/update-listings.mjs          → makes the changes and writes a report
//   node scripts/update-listings.mjs --dry    → only prints what would change
//   add --only=events (or internships, talks, links) to run just one part
//
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (GitHub secrets; never in the site).
// A --dry run also works with SUPABASE_ANON_KEY (it can only see published listings).
//
// What it does:
//   1. Internships: checks the company job boards in scripts/sources.json for Bangalore
//      intern postings. New ones are added as *pending* (approve them at /admin);
//      published ones the board no longer shows are marked *closed*.
//   2. TEDx: reads TED's official event directory for public Bengaluru TEDx events.
//      New ones are added as pending; dates TED has changed are updated in place.
//   3. Events: reads Meetup group calendars and Luma's Bengaluru page (scripts/sources.json)
//      for upcoming events. New ones are added as pending.
//   4. Links: checks every other Apply link and reports ones that look broken.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { todayIST } from "./lib/data.mjs";
import { fetchFeedEvents } from "./lib/event-feeds.mjs";

const DRY = process.argv.includes("--dry");
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7);
const runs = (part) => !ONLY || ONLY === part;
const UA = { "User-Agent": "BLRPULSE-listings-bot (+https://blrpulse.vercel.app)" };
const TODAY = todayIST();
const report = { added: [], removed: [], changed: [], links: [], warnings: [] };

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY } = process.env;
const KEY = SUPABASE_SERVICE_ROLE_KEY || (DRY ? SUPABASE_ANON_KEY : "");
if (!SUPABASE_URL || !KEY) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first (or SUPABASE_ANON_KEY for a --dry run).");
  process.exit(1);
}
const db = createClient(SUPABASE_URL, KEY, { auth: { persistSession: false } });

// Every listing of a kind, whatever its status, so rejected items are never re-added.
async function rowsOf(kind) {
  const { data, error } = await db.from("listings").select("id, status, data").eq("kind", kind);
  if (error) throw new Error(`Couldn't read ${kind} listings: ${error.message}`);
  return data;
}
async function write(op, what) {
  if (DRY) return;
  const { error } = await op;
  if (error) report.warnings.push(`Couldn't save ${what}: ${error.message}`);
}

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
  const rows = await rowsOf("internship");
  const listedIds = new Map(rows.map((r) => [postingIdFromLink(r.data.applyLink || ""), r]));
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
        });
      }
    }
  }

  // Close published internships whose posting has disappeared from a board that loaded fine.
  for (const r of rows) {
    const it = r.data;
    const id = postingIdFromLink(it.applyLink || "");
    if (r.status !== "published" || !id || !fetchedCompanies.has(it.company) || seenIds.has(id)) continue;
    report.removed.push(`Internship: **${it.role}** at ${it.company} — no longer on ${it.company}'s job board (marked closed)`);
    await write(db.from("listings").update({ status: "closed" }).eq("id", r.id), it.role);
  }
  for (const a of toAdd) {
    delete a._id;
    report.added.push(`Internship: **${a.role}** at ${a.company} — [posting](${a.applyLink}) (pending review)`);
    await write(db.from("listings").insert({ kind: "internship", status: "pending", source: "nightly", data: a }), a.role);
  }
}

// ─── 2. TEDx ────────────────────────────────────────────────
const tedNext = (html) => {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]).props.pageProps : null;
};
// TED stores times in UTC; listings use the Bengaluru date.
const istDate = (iso) => new Date(new Date(iso).getTime() + 330 * 60000).toISOString().slice(0, 10);

async function updateTalks() {
  const rows = await rowsOf("talk");
  const byId = new Map(rows.map((r) => [(r.data.applyLink || "").match(/events\/(\d+)/)?.[1], r]));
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

  for (const ev of found) {
    const row = byId.get(ev.id);
    const existing = row?.data;
    const publicEvent = !/youth/i.test(ev.licenseLabel || "") && !/invite/i.test(ev.availability || "");
    if (existing) {
      const d = istDate(ev.beginAt);
      if (existing.startDate !== d) {
        report.changed.push(`TEDx: **${existing.name}** moved from ${existing.startDate} to ${d}`);
        await write(db.from("listings").update({ data: { ...existing, startDate: d } }).eq("id", row.id), existing.name);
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
    };
    report.added.push(`TEDx: **${entry.name}** on ${entry.startDate} — [TED page](${entry.applyLink}) (pending review)`);
    await write(db.from("listings").insert({ kind: "talk", status: "pending", source: "nightly", data: entry }), entry.name);
  }
}

// ─── 3. Events from Meetup and Luma ─────────────────────────
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function updateEvents() {
  const sources = JSON.parse(readFileSync("scripts/sources.json", "utf8"));
  const rows = await rowsOf("event");
  const links = new Set(rows.map((r) => r.data.applyLink));
  const names = new Set(rows.map((r) => `${norm(r.data.name)}|${r.data.startDate}`));
  const found = await fetchFeedEvents(sources, TODAY, report.warnings);
  for (const e of found) {
    if (links.has(e.applyLink) || names.has(`${norm(e.name)}|${e.startDate}`)) continue;
    report.added.push(`${e.type}: **${e.name}** on ${e.startDate} (${e.area}) — [page](${e.applyLink}) (pending review)`);
    await write(db.from("listings").insert({ kind: "event", status: "pending", source: "feed", data: e }), e.name);
  }
}

// ─── 4. Link check ──────────────────────────────────────────
async function checkLinks() {
  const links = [];
  const { data, error } = await db.from("listings").select("data").eq("status", "published");
  if (error) { report.warnings.push(`Link check skipped: ${error.message}`); return; }
  {
    for (const it of data.map((r) => r.data)) {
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
if (runs("internships")) await updateInternships();
if (runs("talks")) await updateTalks();
if (runs("events")) await updateEvents();
if (runs("links")) await checkLinks();

const lines = [`Nightly listing update for ${TODAY}.`, ""];
const section = (title, arr) => { if (arr.length) lines.push(`### ${title}`, ...arr.map((x) => `- ${x}`), ""); };
section("Added", report.added);
section("Removed", report.removed);
section("Changed", report.changed);
section("Apply links that look broken (not changed — please check)", report.links);
section("Warnings", report.warnings);
if (report.added.length) lines.push("New items are waiting for approval at https://blrpulse.vercel.app/admin.");
const body = lines.join("\n");
console.log(body);

if (!DRY) writeFileSync(".listings-report.md", body);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, body + "\n");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `summary=${report.added.length} added, ${report.removed.length} removed, ${report.changed.length} changed\n`);
