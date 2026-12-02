// Turns an approved submission issue into a listing.
//   node scripts/add-submission.mjs <path-to-issue-body.md> <issue-number>
// Reads the ```json listing block from the issue body (a maintainer may have edited it),
// adds the listing to the right data file, and prints the file it changed.
import { readFileSync, appendFileSync } from "node:fs";
import { readData, writeData, todayIST } from "./lib/data.mjs";

const [bodyPath, issueNo] = process.argv.slice(2);
const body = readFileSync(bodyPath, "utf8");
const m = body.match(/```json listing\s*([\s\S]*?)```/);
if (!m) throw new Error("No ```json listing block found in the issue.");
const d = JSON.parse(m[1]);

const s = (v, max) => String(v ?? "").trim().slice(0, max);
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(s(v, 10)) ? s(v, 10) : undefined);
const link = s(d.applyLink, 400);
if (!/^https?:\/\//i.test(link)) throw new Error("The listing needs an http(s) link.");

const category = s(d.category, 30);
const venue = s(d.venue, 160);
const base = {
  startDate: date(d.startDate),
  ...(date(d.endDate) ? { endDate: date(d.endDate) } : {}),
  venue: venue || "Venue to be announced",
  area: s(d.area, 60) || "Bengaluru",
  ...(venue ? {} : { venueTBA: true }),
  applyLink: link,
  description: s(d.description, 500),
  tags: [],
  source: `submission #${issueNo}`,
  addedOn: todayIST(),
};

let key, entry;
if (category === "Internship") {
  key = "internships";
  const fieldMap = { "CS & IT": "Software Engineering", "": "Other" };
  entry = {
    role: s(d.title, 140),
    company: s(d.organiser, 120),
    field: fieldMap[s(d.field, 30)] ?? s(d.field, 30),
    mode: ["Onsite", "Hybrid", "Remote"].includes(d.mode) ? d.mode : "Not stated",
    area: base.area,
    stipend: "Stipend not listed on the posting",
    duration: "Duration not listed on the posting",
    eligibility: "See the posting for requirements",
    skills: [],
    applyLink: link,
    description: base.description,
    source: base.source,
    addedOn: base.addedOn,
  };
} else if (["Run", "Marathon", "Cycling", "Yoga", "Wellness Fest"].includes(category)) {
  key = "wellness";
  entry = { name: s(d.title, 140), organiser: s(d.organiser, 120), type: category, ...base };
} else if (category === "TEDx") {
  key = "talks";
  entry = { name: s(d.title, 140), organiser: s(d.organiser, 120), type: "TEDx", ...base };
} else if (["Hackathon", "Meetup", "Workshop", "Conference", "Tech Fest", "Expo"].includes(category)) {
  key = "events";
  entry = { name: s(d.title, 140), organiser: s(d.organiser, 120), type: category, branches: [s(d.field, 30) || "CS & IT"], ...base };
} else {
  throw new Error(`Unknown category "${category}".`);
}
if (key !== "internships" && !entry.startDate) throw new Error("The listing needs a start date (YYYY-MM-DD).");

const { header, items } = readData(key);
if (items.some((x) => x.applyLink === link)) throw new Error("A listing with this link already exists.");
items.push(entry);
writeData(key, header, items);
console.log(`Added to ${key}: ${entry.name || entry.role}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `file=${key}\n`);
