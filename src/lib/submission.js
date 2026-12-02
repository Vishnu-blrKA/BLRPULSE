// Turns the "List yours" form into a row for the `listings` table (saved as pending).
// The database checks it again (see supabase/schema.sql), so this is for friendly messages.
export const CATEGORIES = ["Hackathon", "Meetup", "Workshop", "Conference", "Tech Fest", "Expo", "Internship", "Run", "Marathon", "Cycling", "Yoga", "Wellness Fest", "TEDx"];
const WELLNESS = ["Run", "Marathon", "Cycling", "Yoga", "Wellness Fest"];
export const FIELDS = ["CS & IT", "Electronics", "Electrical", "Mechanical", "Civil", "Biotech", "Aerospace", "Chemical", "Medical"];
export const MODES = ["Onsite", "Hybrid", "Remote"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const str = (v, max) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

// Returns { row } or { errors: [i18n keys] }.
export function buildSubmission(form) {
  const d = {
    category: str(form.category, 30),
    title: str(form.title, 140),
    organiser: str(form.organiser, 120),
    startDate: str(form.startDate, 10),
    endDate: str(form.endDate, 10),
    venue: str(form.venue, 160),
    area: str(form.area, 60),
    field: str(form.field, 30),
    mode: str(form.mode, 10),
    applyLink: str(form.applyLink, 400),
    description: str(form.description, 500),
  };
  const errors = [];
  if (!CATEGORIES.includes(d.category)) errors.push("form.e.category");
  if (d.title.length < 3) errors.push("form.e.title");
  if (d.organiser.length < 2) errors.push("form.e.organiser");
  if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(d.applyLink)) errors.push("form.e.link");
  if (d.category !== "Internship" && !DATE.test(d.startDate)) errors.push("form.e.start");
  if (d.endDate && (!DATE.test(d.endDate) || d.endDate < d.startDate)) errors.push("form.e.end");
  if (d.field && !FIELDS.includes(d.field)) errors.push("form.e.field");
  if (d.mode && !MODES.includes(d.mode)) errors.push("form.e.mode");
  if (d.description.length < 10) errors.push("form.e.desc");
  if (errors.length) return { errors };

  const base = {
    startDate: d.startDate || undefined,
    ...(d.endDate ? { endDate: d.endDate } : {}),
    venue: d.venue || "Venue to be announced",
    area: d.area || "Bengaluru",
    ...(d.venue ? {} : { venueTBA: true }),
    applyLink: d.applyLink,
    description: d.description,
    tags: [],
  };

  let kind, data;
  if (d.category === "Internship") {
    kind = "internship";
    const fieldMap = { "CS & IT": "Software Engineering", "": "Other" };
    data = {
      role: d.title, company: d.organiser, field: fieldMap[d.field] ?? d.field,
      mode: d.mode || "Not stated", area: base.area,
      stipend: "Stipend not listed on the posting", duration: "Duration not listed on the posting",
      eligibility: "See the posting for requirements", skills: [],
      applyLink: d.applyLink, description: d.description,
    };
  } else if (WELLNESS.includes(d.category)) {
    kind = "wellness";
    data = { name: d.title, organiser: d.organiser, type: d.category, ...base };
  } else if (d.category === "TEDx") {
    kind = "talk";
    data = { name: d.title, organiser: d.organiser, type: "TEDx", ...base };
  } else {
    kind = "event";
    data = { name: d.title, organiser: d.organiser, type: d.category, branches: [d.field || "CS & IT"], ...base };
  }
  return { row: { kind, status: "pending", source: "form", data } };
}
