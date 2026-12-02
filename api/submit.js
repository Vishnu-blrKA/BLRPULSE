// Vercel serverless function: POST /api/submit
// Turns a "List yours" form submission into a GitHub issue labelled "submission".
// Nothing is published here: a maintainer reviews the issue and adds the "approved"
// label, which makes a GitHub Action open a pull request adding the listing.
//
// Needs two Vercel environment variables:
//   GITHUB_SUBMIT_TOKEN  a fine-grained GitHub token with "Issues: read and write" on this repo only
//   GITHUB_REPO          owner/name, e.g. Vishnu-blrKA/BLRPULSE

const CATEGORIES = [
  "Hackathon", "Meetup", "Workshop", "Conference", "Tech Fest", "Expo",
  "Internship", "Run", "Marathon", "Cycling", "Yoga", "Wellness Fest", "TEDx",
];
const FIELDS = ["", "CS & IT", "Electronics", "Electrical", "Mechanical", "Civil", "Biotech", "Aerospace", "Chemical", "Medical"];
const MODES = ["", "Onsite", "Hybrid", "Remote"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Strip control characters and backticks (backticks could break the issue's code block).
const str = (v, max) => String(v ?? "").replace(/[\u0000-\u001f`]/g, " ").trim().slice(0, max);

function validate(b) {
  const d = {
    category: str(b.category, 30),
    title: str(b.title, 140),
    organiser: str(b.organiser, 120),
    startDate: str(b.startDate, 10),
    endDate: str(b.endDate, 10),
    venue: str(b.venue, 160),
    area: str(b.area, 60),
    field: str(b.field, 30),
    mode: str(b.mode, 10),
    applyLink: str(b.applyLink, 400),
    description: str(b.description, 500),
  };
  const errors = [];
  if (!CATEGORIES.includes(d.category)) errors.push("Pick a category.");
  if (d.title.length < 3) errors.push("Add a title.");
  if (d.organiser.length < 2) errors.push("Add the organiser or company.");
  if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(d.applyLink)) errors.push("Add a valid link starting with http.");
  if (d.category !== "Internship" && !DATE.test(d.startDate)) errors.push("Add a start date.");
  if (d.startDate && !DATE.test(d.startDate)) errors.push("Start date looks wrong.");
  if (d.endDate && (!DATE.test(d.endDate) || d.endDate < d.startDate)) errors.push("End date looks wrong.");
  if (!FIELDS.includes(d.field)) errors.push("Pick a field from the list.");
  if (!MODES.includes(d.mode)) errors.push("Pick a work mode from the list.");
  if (d.description.length < 10) errors.push("Add a short description.");
  return { d, errors };
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

  // Spam trap: real people never fill the hidden "website" field.
  if (body.website) return res.status(200).json({ ok: true });

  const { d, errors } = validate(body);
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });

  const token = process.env.GITHUB_SUBMIT_TOKEN;
  const repo = process.env.GITHUB_REPO || "Vishnu-blrKA/BLRPULSE";
  if (!token) return res.status(503).json({ error: "Submissions aren't switched on yet. Please try again later." });

  const md = (s) => s.replace(/[<>`]/g, ""); // keep issue markdown tame
  const issueBody = [
    `**${md(d.category)}** · submitted through the BLRPULSE form`,
    "",
    `| | |`,
    `|---|---|`,
    `| Title | ${md(d.title)} |`,
    `| Organiser | ${md(d.organiser)} |`,
    `| Dates | ${d.startDate || "—"}${d.endDate ? ` to ${d.endDate}` : ""} |`,
    `| Venue | ${md(d.venue) || "—"}${d.area ? `, ${md(d.area)}` : ""} |`,
    `| Field | ${d.field || "—"} |`,
    d.category === "Internship" ? `| Work mode | ${d.mode || "—"} |` : null,
    `| Link | ${md(d.applyLink)} |`,
    "",
    md(d.description),
    "",
    "**To publish:** check the link and details, edit the JSON below if needed, then add the `approved` label.",
    "",
    "```json listing",
    JSON.stringify(d, null, 2),
    "```",
  ].filter((x) => x !== null).join("\n");

  const r = await fetch(`https://api.github.com/repos/${repo}/issues`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "blrpulse-submissions",
    },
    body: JSON.stringify({ title: `Submission: ${d.title}`, body: issueBody, labels: ["submission"] }),
  });
  if (!r.ok) {
    console.error("GitHub issue creation failed", r.status, await r.text());
    return res.status(502).json({ error: "Couldn't send your submission right now. Please try again later." });
  }
  return res.status(200).json({ ok: true });
};

module.exports.validate = validate; // used by the local test
