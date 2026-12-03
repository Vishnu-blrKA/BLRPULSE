// Search that understands everyday phrases, e.g.
//   "free hackathons this weekend", "AI in Koramangala", "remote internships", "marathon dec".
// Every word must match somewhere (name, organiser, venue, area, tags…). Some words are
// understood as filters instead: dates ("today", "this weekend", "december"), cost ("free",
// "paid"), work mode ("remote") and kind ("internship", "tedx", "run").
// Small typos are forgiven ("koramangla" → "koramangala").
import { parse } from "./dates";

const today = new Date();
today.setHours(0, 0, 0, 0);
const day = (d, n = 0) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

// Words that carry no meaning here (everything is in Bengaluru).
const STOP = new Set("a an the in at on near around for of and or with to me my show find all any some upcoming events event listings bangalore bengaluru blr namma city happening".split(" "));

// Kinds: these words narrow the search to one section.
const KIND = {
  internship: "internship", internships: "internship", intern: "internship", interns: "internship", job: "internship", jobs: "internship",
  tedx: "talk", ted: "talk", talk: "talk", talks: "talk",
  wellness: "wellness", run: "wellness", runs: "wellness", running: "wellness", marathon: "wellness", marathons: "wellness",
  cycling: "wellness", cyclothon: "wellness", yoga: "wellness", fitness: "wellness",
};
// Marathons and runs also have their own type, so keep them as words too.
const KIND_ALSO_WORD = new Set(["marathon", "marathons", "cycling", "cyclothon", "yoga"]);

// Other spellings of the same thing.
const SYN = {
  hack: ["hackathon"], hacks: ["hackathon"], hackathons: ["hackathon"],
  meetups: ["meetup"], workshops: ["workshop"], conferences: ["conference"], conf: ["conference"],
  summit: ["summit", "conference"], expos: ["expo"], exhibition: ["expo", "exhibition"],
  fest: ["fest"], fests: ["fest"], festival: ["fest", "festival"], techfest: ["tech fest"],
  ml: ["machine learning", "ml"], ai: ["ai", "artificial intelligence", "genai", "gen-ai", "llm"], genai: ["genai", "gen-ai", "generative"],
  js: ["javascript", "js"], py: ["python"], k8s: ["kubernetes"], devops: ["devops", "sre"],
  cs: ["cs & it"], it: ["cs & it"], ece: ["electronics"], eee: ["electrical"], mech: ["mechanical"], bio: ["biotech", "bio"],
  aero: ["aerospace"], medicine: ["medical"], health: ["health", "medical"], doctors: ["medical"],
  koramangla: ["koramangala"], hsr: ["hsr layout"], whitefield: ["whitefield"], ecity: ["electronic city"],
};

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// Date phrases → a { from, to } range (inclusive).
function dateRange(words, i) {
  const w = words[i], next = words[i + 1];
  const dow = today.getDay(); // 0 Sun … 6 Sat
  const sunday = day(today, (7 - dow) % 7);
  if (w === "today" || w === "tonight") return { len: 1, from: today, to: today, label: "today" };
  if (w === "tomorrow") return { len: 1, from: day(today, 1), to: day(today, 1), label: "tomorrow" };
  if ((w === "this" || w === "next") && /^(weekend|week|month)$/.test(next || "")) {
    const nextOne = w === "next";
    if (next === "weekend") {
      let sat = day(today, (6 - dow + 7) % 7);
      if (dow === 0) sat = day(today, -1); // Sunday: "this weekend" is today
      if (nextOne) sat = day(sat, 7);
      return { len: 2, from: nextOne || dow !== 0 ? sat : today, to: day(sat, 1), label: `${w} weekend` };
    }
    if (next === "week") return nextOne
      ? { len: 2, from: day(sunday, 1), to: day(sunday, 7), label: "next week" }
      : { len: 2, from: today, to: sunday, label: "this week" };
    const m = today.getMonth() + (nextOne ? 1 : 0);
    const from = nextOne ? new Date(today.getFullYear(), m, 1) : today;
    return { len: 2, from, to: new Date(today.getFullYear(), m + 1, 0), label: `${w} month` };
  }
  if (w === "weekend") return { ...dateRange(["this", "weekend"], 0), len: 1 };
  const mi = MONTHS.indexOf(w.slice(0, 3));
  if (mi >= 0 && (w.length === 3 || "january february march april may june july august september october november december".split(" ")[mi].startsWith(w))) {
    const y = today.getFullYear() + (mi < today.getMonth() ? 1 : 0);
    return { len: 1, from: new Date(y, mi, 1), to: new Date(y, mi + 1, 0), label: w };
  }
  return null;
}

// Turns the text in the box into words and filters.
export function parseQuery(raw) {
  const words = String(raw || "").toLowerCase().replace(/[“”"']/g, "").split(/[\s,]+/).filter(Boolean);
  const q = { words: [], kinds: new Set(), range: null, free: null, mode: null, labels: [], empty: true };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const r = dateRange(words, i);
    if (r) { q.range = r; q.labels.push(r.label); i += r.len - 1; continue; }
    if (w === "free") { q.free = true; q.labels.push("free"); continue; }
    if (w === "paid") { q.free = false; q.labels.push("paid"); continue; }
    if (/^(remote|hybrid|onsite|on-site|wfh)$/.test(w)) { q.mode = w === "wfh" ? "remote" : w.replace("-", ""); q.labels.push(q.mode); continue; }
    if (KIND[w]) {
      q.kinds.add(KIND[w]);
      q.labels.push(KIND[w] === "talk" ? "TEDx" : KIND[w]);
      if (!KIND_ALSO_WORD.has(w)) continue;
    }
    if (STOP.has(w)) continue;
    q.words.push(w);
  }
  q.empty = !q.words.length && !q.kinds.size && !q.range && q.free === null && !q.mode;
  return q;
}

// The searchable text of a listing.
export function textOf(item, kind) {
  const parts = kind === "internship"
    ? [item.role, item.company, item.field, item.mode, item.area, item.description, item.eligibility, item.stipend, ...(item.skills || [])]
    : [item.name, item.organiser, item.company, item.description, item.venue, item.area, item.type, item.distances, ...(item.branches || []), ...(item.tags || [])];
  return " " + parts.filter(Boolean).join(" ").toLowerCase() + " ";
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Short words ("ai", "ml", "js") must be whole words, so "ai" doesn't match "maintain".
function hasWord(text, w) {
  const options = SYN[w] ? [w, ...SYN[w]] : [w];
  return options.some((o) => (o.length <= 3 ? new RegExp(`[^a-z0-9]${esc(o)}[^a-z0-9]`).test(text) : text.includes(o)));
}

// Does one listing match the parsed query?
export function matchesQuery(item, kind, q, text = textOf(item, kind)) {
  if (q.empty) return true;
  if (q.kinds.size && !q.kinds.has(kind)) return false;
  if (q.mode && (kind !== "internship" || String(item.mode).toLowerCase() !== q.mode)) return false;
  if (q.free === true && (kind === "internship" || item.free !== true)) return false;
  if (q.free === false && !(kind === "internship" ? item.paid : item.free === false)) return false;
  if (q.range) {
    if (kind === "internship") return false;
    const s = parse(item.startDate), e = parse(item.endDate || item.startDate);
    if (e < q.range.from || s > q.range.to) return false;
  }
  return q.words.every((w) => hasWord(text, w));
}

// ─── Typos ─────────────────────────────────────────────────
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// For words that match nothing at all, swap in the closest real word from the listings.
// Returns the corrected query and what was changed (to show "Showing results for …").
export function correctTypos(q, texts) {
  if (!q.words.length) return { q, fixed: [] };
  const all = texts.join(" ");
  const fixed = [];
  let vocab = null;
  const words = q.words.map((w) => {
    if (w.length < 4 || hasWord(all, w)) return w;
    vocab ||= [...new Set(all.split(/[^a-z0-9&+#.-]+/).filter((x) => x.length >= 4))];
    const max = w.length >= 7 ? 2 : 1;
    let best = null, bestD = max + 1;
    for (const v of vocab) {
      const d = editDistance(w, v, max);
      if (d < bestD || (d === bestD && best && v.length < best.length)) { best = v; bestD = d; }
    }
    if (best && bestD <= max) { fixed.push([w, best]); return best; }
    return w;
  });
  return { q: fixed.length ? { ...q, words } : q, fixed };
}
