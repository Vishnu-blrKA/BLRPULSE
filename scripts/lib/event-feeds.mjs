// Reads upcoming Bengaluru events from public feeds and turns them into listings.
//   • Meetup: every group in sources.json → its public calendar feed (iCal).
//   • Luma: the public Bengaluru city page; only events that look tech-related.
// Returns plain listing objects (same fields the site uses). Nothing is saved here.

const UA = { "User-Agent": "BLRPULSE-listings-bot (+https://blrpulse.vercel.app)" };
const get = async (url) => {
  const r = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} for ${url}`);
  return r.text();
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── iCal parsing (just what Meetup's feeds use) ─────────────
function parseICS(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n"); // unfold long lines
  const events = [];
  let cur = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT") { if (cur) events.push(cur); cur = null; }
    else if (cur) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const [name, ...params] = line.slice(0, i).split(";");
      const value = line.slice(i + 1).replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
      cur[name.toUpperCase()] = { value, params };
    }
  }
  return events;
}
// "20261205T090000" (already Bengaluru time) → { date: "2026-12-05", time: "9:00 AM" }
function icsDate(v) {
  const m = String(v || "").match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?(Z)?/);
  if (!m) return null;
  let [, y, mo, d, hh, mm, z] = m;
  if (z && hh) { // UTC → IST
    const t = new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mm) + 330 * 60000);
    [y, mo, d, hh, mm] = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes()].map((n, k) => String(n).padStart(k ? 2 : 4, "0"));
  }
  return { date: `${y}-${mo}-${d}`, time: hh ? clock(+hh, +mm) : "" };
}
const clock = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
const istParts = (iso) => {
  const t = new Date(new Date(iso).getTime() + 330 * 60000);
  return { date: t.toISOString().slice(0, 10), time: clock(t.getUTCHours(), t.getUTCMinutes()) };
};

// Plain-text summary from a Markdown-ish description.
function summary(text, fallback) {
  const s = String(text || "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → their text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[#*_>`~|]+/g, " ")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  const out = s.length > 280 ? s.slice(0, 277).replace(/\s+\S*$/, "") + "…" : s;
  return out.length >= 10 ? out : fallback;
}

// ─── Classification ─────────────────────────────────────────
export function guessType(text) {
  const t = text.toLowerCase();
  if (/hackathon|\bhack (day|night|hour)|buildathon|\bhacker night/.test(t)) return "Hackathon";
  if (/workshop|bootcamp|hands[- ]on|masterclass|build .* in \d+ hours?/.test(t)) return "Workshop";
  if (/\bexpo\b|exhibition|trade show/.test(t)) return "Expo";
  if (/fest\b|festival/.test(t)) return "Tech Fest";
  if (/conference|summit|conclave|symposium|\bcon \d{4}/.test(t)) return "Conference";
  return "Meetup";
}
const FIELD_WORDS = [
  ["Electronics", /vlsi|semiconductor|embedded|electronics|\biot\b|fpga|pcb|chip design/],
  ["Electrical", /electrical|power systems|\bgrid\b|smart energy|battery/],
  ["Mechanical", /mechanical|automotive|\bev\b|electric vehicle|robotics|manufacturing|\bcad\b/],
  ["Aerospace", /aerospace|aviation|drone|\bspace\b|satellite/],
  ["Biotech", /biotech|bioinformatics|genomic|life science|synthetic bio/],
  ["Medical", /medical|health ?care|clinical|hospital|medtech/],
  ["Civil", /civil engineering|construction|urban planning|infrastructure design/],
  ["Chemical", /chemical engineering|chemistry|materials science/],
];
export function guessBranches(text) {
  const t = text.toLowerCase();
  const out = FIELD_WORDS.filter(([, re]) => re.test(t)).map(([b]) => b);
  if (!out.length || /software|developer|\bai\b|machine learning|\bdata\b|cloud|coding|programming|web|devops|security/.test(t)) out.unshift("CS & IT");
  return [...new Set(out)].slice(0, 3);
}
// Luma's city page mixes tech with art, music and wellness; keep the tech ones.
const TECH = /\bai\b|\bml\b|\bllm|agent|gen-?ai|machine learning|data|developer|\bdev\b|engineer|software|hack|code|coding|cloud|devops|security|vulnerab|startup|founder|product|\bvc\b|pitch|saas|api|open source|python|java|swift|rust|react|kubernetes|lakehouse|robot|physical ai|web3|blockchain|design system|\bux\b|tech/i;

// ─── Sources ────────────────────────────────────────────────
async function fromMeetup(groups, warnings) {
  const out = [];
  for (const [slug, organiser] of Object.entries(groups)) {
    let ics;
    try { ics = await get(`https://www.meetup.com/${slug}/events/ical/`); }
    catch (e) { warnings.push(`Meetup ${slug}: ${e.message}`); continue; }
    await sleep(300);
    for (const ev of parseICS(ics)) {
      const start = icsDate(ev.DTSTART?.value);
      const end = icsDate(ev.DTEND?.value);
      const link = ev.URL?.value || "";
      if (!start || !/^https:\/\/www\.meetup\.com\//.test(link)) continue;
      const name = (ev.SUMMARY?.value || "").trim();
      // The feed starts each description with the group's name; drop it.
      const desc = (ev.DESCRIPTION?.value || "").replace(/^[^\n]*\n/, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
      // Meetup's feed often leaves LOCATION empty; many descriptions say "Venue: …" instead.
      const fromDesc = (desc.match(/venue\W{0,4}[:\-–]\W{0,4}([^\n]{4,160})/i) || [])[1] || "";
      const loc = (ev.LOCATION?.value || fromDesc).replace(/[*_]/g, "").trim();
      // In-person Bengaluru events only: skip ones described as online or virtual.
      if (/\b(virtual|online)\s+(event|meetup|session|conference|webinar)|\bwebinar\b/i.test(`${name} ${desc.slice(0, 400)}`)) continue;
      const online = !loc || /^(tbd|tba|to be announced)\b|online|zoom|google meet|teams|virtual/i.test(loc);
      const [venue, ...rest] = loc.split(/\s*,\s*/);
      const text = `${name} ${desc}`;
      out.push({
        name,
        organiser,
        type: guessType(name),
        branches: guessBranches(text),
        startDate: start.date,
        ...(end && end.date !== start.date ? { endDate: end.date } : {}),
        ...(start.time ? { time: end?.time && end.date === start.date ? `${start.time} – ${end.time}` : start.time } : {}),
        venue: online ? "Venue on the Meetup page" : venue,
        area: online ? "Bengaluru" : (rest.find((p) => !/bengaluru|bangalore|karnataka|india|\d{6}/i.test(p)) || "Bengaluru"),
        ...(online ? { venueTBA: true } : {}),
        applyLink: link,
        description: summary(desc, `A ${organiser} meetup in Bengaluru. See the Meetup page for details.`),
        tags: ["meetup"],
      });
    }
  }
  return out;
}

async function fromLuma(cities, warnings) {
  const out = [];
  for (const city of cities) {
    let html;
    try { html = await get(`https://luma.com/${city}`); }
    catch (e) { warnings.push(`Luma ${city}: ${e.message}`); continue; }
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    const items = m ? JSON.parse(m[1])?.props?.pageProps?.initialData?.data?.events : null;
    if (!Array.isArray(items)) { warnings.push(`Luma ${city}: page layout changed; no events read.`); continue; }
    for (const it of items) {
      const e = it.event || {};
      const g = e.geo_address_info || {};
      if (e.visibility !== "public" || e.location_type === "online") continue;
      if (!/bengaluru|bangalore/i.test(`${g.city} ${g.full_address}`)) continue;
      if (!TECH.test(e.name || "")) continue;
      const s = istParts(e.start_at);
      const en = e.end_at ? istParts(e.end_at) : null;
      const host = (it.hosts || []).map((h) => h.name).filter(Boolean)[0];
      const organiser = it.calendar?.name && it.calendar.name !== "Personal" ? it.calendar.name : host || "Luma community";
      const area = g.sublocality || g.city || "Bengaluru";
      out.push({
        name: e.name.trim(),
        organiser,
        type: guessType(e.name),
        branches: guessBranches(e.name),
        startDate: s.date,
        ...(en && en.date !== s.date ? { endDate: en.date } : {}),
        time: en && en.date === s.date ? `${s.time} – ${en.time}` : s.time,
        venue: g.address && g.address !== area ? g.address : g.short_address || area,
        area,
        ...(g.mode === "shown" || g.address ? {} : { venueTBA: true }),
        ...(it.ticket_info?.is_free === true ? { free: true } : it.ticket_info?.is_free === false ? { free: false } : {}),
        applyLink: `https://luma.com/${e.url}`,
        description: `${guessType(e.name)} in ${area}, hosted by ${organiser} on Luma. See the event page for the agenda and to register.`,
        tags: ["luma"],
      });
    }
  }
  return out;
}

// All upcoming events from every feed, without duplicates (same link, or same name and day).
// Only events in the next 90 days, so recurring meetups don't fill the queue a year ahead.
const HORIZON_DAYS = 90;
export async function fetchFeedEvents(sources, today, warnings) {
  const until = new Date(Date.parse(today) + HORIZON_DAYS * 86400000).toISOString().slice(0, 10);
  const all = [
    ...(await fromMeetup(sources.meetup || {}, warnings)),
    ...(await fromLuma(sources.luma || [], warnings)),
  ];
  const seen = new Set();
  return all.filter((e) => {
    if (e.startDate < today || e.startDate > until) return false;
    const k1 = e.applyLink, k2 = `${e.name.toLowerCase()}|${e.startDate}`;
    if (seen.has(k1) || seen.has(k2)) return false;
    seen.add(k1); seen.add(k2);
    return true;
  });
}
