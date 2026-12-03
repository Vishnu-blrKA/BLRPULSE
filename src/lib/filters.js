// Filtering for the four sections. The search box is understood by lib/search.js.
import { parse, isPast, isOpen, internOpen } from "./dates";
import { parseQuery, matchesQuery, textOf, correctTypos } from "./search";
import { organiserKey } from "./upvotes";

export const INITIAL = {
  q: "", type: "", branch: "", area: "", cost: "", trust: "", when: "upcoming",
  field: "", mode: "", pay: "", istatus: "open",
  wwhen: "upcoming", wtype: "", twhen: "upcoming",
};

// The search text of every listing, worked out once per data load.
const textCache = new WeakMap();
function textsFor(data) {
  if (!textCache.has(data)) {
    const m = new Map();
    for (const e of data.events) m.set(e, textOf(e, "event"));
    for (const i of data.internships) m.set(i, textOf(i, "internship"));
    for (const e of data.wellness) m.set(e, textOf(e, "wellness"));
    for (const e of data.talks) m.set(e, textOf(e, "talk"));
    textCache.set(data, m);
  }
  return textCache.get(data);
}

// What the search box means, with typos fixed against words that appear in the listings.
export function understand(data, raw) {
  const texts = textsFor(data);
  const { q, fixed } = correctTypos(parseQuery(raw), [...texts.values()]);
  return { q, fixed, texts };
}

// `verified` is the set of verified organiser keys (for the "Verified only" filter).
export function filterAll(data, s, verified = new Set()) {
  const isVerified = (e) => verified.has(organiserKey(e.organiser)) || (e.company && verified.has(organiserKey(e.company)));
  const { q, fixed, texts } = understand(data, s.q);
  const hit = (item, kind) => matchesQuery(item, kind, q, texts.get(item));

  let events = data.events.filter((e) => {
    if (s.when === "upcoming" && isPast(e)) return false;
    if (s.when === "open" && !isOpen(e)) return false;
    if (s.when === "past" && !isPast(e)) return false;
    if (s.type && e.type !== s.type) return false;
    if (s.branch && !(e.branches || []).includes(s.branch)) return false;
    if (s.area && e.area !== s.area) return false;
    if (s.cost === "free" && !e.free) return false;
    if (s.cost === "paid" && e.free !== false) return false;
    if (s.trust === "verified" && !isVerified(e)) return false;
    return hit(e, "event");
  });
  if (s.when === "past") events = events.reverse();
  if (s.when === "open") events = [...events].sort((a, b) => parse(a.applyDeadline || a.startDate) - parse(b.applyDeadline || b.startDate));

  const internships = data.internships.filter((i) => {
    if (s.istatus === "open" && !internOpen(i)) return false;
    if (s.istatus === "closed" && internOpen(i)) return false;
    if (s.field && i.field !== s.field) return false;
    if (s.mode && i.mode !== s.mode) return false;
    if (s.pay === "paid" && !i.paid) return false;
    return hit(i, "internship");
  });

  let wellness = data.wellness.filter((e) => {
    if (s.wwhen === "upcoming" && isPast(e)) return false;
    if (s.wwhen === "past" && !isPast(e)) return false;
    if (s.wtype && e.type !== s.wtype) return false;
    return hit(e, "wellness");
  });
  if (s.wwhen === "past") wellness = wellness.reverse();

  let talks = data.talks.filter((e) => {
    if (s.twhen === "upcoming" && isPast(e)) return false;
    if (s.twhen === "past" && !isPast(e)) return false;
    return hit(e, "talk");
  });
  if (s.twhen === "past") talks = talks.reverse();

  return { events, internships, wellness, talks, query: q, fixed };
}

// Which section a search should scroll to: the first one with results, in page order.
export function searchTarget(lists) {
  if (lists.query?.kinds.size === 1) return { internship: "internships", talk: "talks", wellness: "wellness", event: "events" }[[...lists.query.kinds][0]];
  if (lists.events.length) return "events";
  if (lists.internships.length) return "internships";
  if (lists.talks.length) return "talks";
  if (lists.wellness.length) return "wellness";
  return "events";
}

// Up to `n` listings for the suggestions under the search box: name matches first, then soonest.
export function suggestions(lists, raw, n = 6) {
  const words = lists.query?.words || [];
  if (!String(raw).trim()) return [];
  const all = [
    ...lists.events.map((x) => ({ item: x, kind: "event" })),
    ...lists.internships.map((x) => ({ item: x, kind: "internship" })),
    ...lists.talks.map((x) => ({ item: x, kind: "talk" })),
    ...lists.wellness.map((x) => ({ item: x, kind: "wellness" })),
  ];
  const nameOf = (r) => (r.item.name || `${r.item.role} ${r.item.company}`).toLowerCase();
  const when = (r) => r.item.startDate || r.item.applyDeadline || "9999";
  return all
    .map((r) => ({ ...r, score: words.filter((w) => nameOf(r).includes(w)).length }))
    .sort((a, b) => b.score - a.score || when(a).localeCompare(when(b)))
    .slice(0, n);
}
