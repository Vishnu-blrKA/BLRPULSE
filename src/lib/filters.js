// Filtering for the four sections, ported from the old app.js.
import { parse, isPast, isOpen, internOpen } from "./dates";
import { matches } from "./ui";

export const INITIAL = {
  q: "", type: "", branch: "", area: "", cost: "", when: "upcoming",
  field: "", mode: "", pay: "", istatus: "open",
  wwhen: "upcoming", wtype: "", twhen: "upcoming",
};

// "internship" as a search term targets the internships section, not the others.
const stripIntern = (q) => (q === "internship" || q === "internships" ? "" : q);

export function filterAll(data, s) {
  const q = s.q.trim().toLowerCase();

  let events = data.events.filter((e) => {
    if (s.when === "upcoming" && isPast(e)) return false;
    if (s.when === "open" && !isOpen(e)) return false;
    if (s.when === "past" && !isPast(e)) return false;
    if (s.type && e.type !== s.type) return false;
    if (s.branch && !(e.branches || []).includes(s.branch)) return false;
    if (s.area && e.area !== s.area) return false;
    if (s.cost === "free" && !e.free) return false;
    if (s.cost === "paid" && e.free !== false) return false;
    return matches(stripIntern(q), [e.name, e.organiser, e.company, e.description, e.venue, e.area, e.type, ...(e.branches || []), ...(e.tags || [])]);
  });
  if (s.when === "past") events = events.reverse();
  if (s.when === "open") events = [...events].sort((a, b) => parse(a.applyDeadline || a.startDate) - parse(b.applyDeadline || b.startDate));

  const internships = data.internships.filter((i) => {
    if (s.istatus === "open" && !internOpen(i)) return false;
    if (s.istatus === "closed" && internOpen(i)) return false;
    if (s.field && i.field !== s.field) return false;
    if (s.mode && i.mode !== s.mode) return false;
    if (s.pay === "paid" && !i.paid) return false;
    return matches(stripIntern(q), [i.role, i.company, i.field, i.mode, i.area, i.description, i.eligibility, ...(i.skills || [])]);
  });

  let wellness = data.wellness.filter((e) => {
    if (s.wwhen === "upcoming" && isPast(e)) return false;
    if (s.wwhen === "past" && !isPast(e)) return false;
    if (s.wtype && e.type !== s.wtype) return false;
    return matches(q, ["wellness", e.name, e.organiser, e.description, e.venue, e.area, e.type, e.distances, ...(e.tags || [])]);
  });
  if (s.wwhen === "past") wellness = wellness.reverse();

  let talks = data.talks.filter((e) => {
    if (s.twhen === "upcoming" && isPast(e)) return false;
    if (s.twhen === "past" && !isPast(e)) return false;
    return matches(q, ["tedx", "talks", e.name, e.organiser, e.description, e.venue, e.area, ...(e.tags || [])]);
  });
  if (s.twhen === "past") talks = talks.reverse();

  return { events, internships, wellness, talks };
}

// Which section a search should scroll to: the first one with results, in page order.
export function searchTarget(lists, q) {
  if (q.trim().toLowerCase().startsWith("intern")) return "internships";
  if (lists.events.length) return "events";
  if (lists.internships.length) return "internships";
  if (lists.talks.length) return "talks";
  if (lists.wellness.length) return "wellness";
  return "events";
}
