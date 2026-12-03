// A normal form for editing a listing (instead of raw JSON). Used for editing and for adding new listings.
// Fields the form doesn't know about are kept as they are.
import { useState } from "react";

const EVENT_TYPES = ["Hackathon", "Tech Fest", "Meetup", "Workshop", "Conference", "Expo"];
const WELLNESS_TYPES = ["Run", "Marathon", "Cycling", "Yoga", "Wellness Fest"];
const FIELDS = ["CS & IT", "Electronics", "Electrical", "Mechanical", "Civil", "Biotech", "Aerospace", "Chemical", "Medical"];
const MODES = ["Onsite", "Hybrid", "Remote", "Not stated"];
const INTERN_FIELDS = ["Software Engineering", "Data & AI", "Design", "Product", "Security", "Content & Marketing", "HR & People", "Finance & Legal", "Electronics", "Mechanical", "Biotech", "Other"];
export const KINDS = [["event", "Event"], ["internship", "Internship"], ["talk", "TEDx talk"], ["wellness", "Wellness"]];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const list = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);

// Checks a listing; returns a list of problems (empty when it's fine to save).
export function problems(kind, d) {
  const p = [];
  const title = kind === "internship" ? d.role : d.name;
  if (!title || title.trim().length < 3) p.push(kind === "internship" ? "Add the role." : "Add a name.");
  if (kind === "internship" ? !d.company : !d.organiser) p.push(kind === "internship" ? "Add the company." : "Add the organiser.");
  if (!/^https?:\/\/\S+\.\S+/.test(d.applyLink || "")) p.push("Add a link starting with http.");
  if (!d.description || d.description.trim().length < 10) p.push("Add a description (at least 10 characters).");
  if (kind !== "internship" && !DATE.test(d.startDate || "")) p.push("Add the start date.");
  if (d.endDate && d.startDate && d.endDate < d.startDate) p.push("The end date is before the start date.");
  if (kind === "internship" && d.startDate && !DATE.test(d.startDate)) p.push("The start date looks wrong.");
  return p;
}

// Removes empty values so the saved listing stays tidy.
export function clean(d) {
  const out = {};
  for (const [k, v] of Object.entries(d)) {
    if (v === "" || v === undefined || v === null) continue;
    if (Array.isArray(v) && !v.length && !["tags", "skills"].includes(k)) continue;
    out[k] = typeof v === "string" ? v.trim() : v;
  }
  return out;
}

export function blank(kind) {
  if (kind === "internship") return { role: "", company: "", field: "Software Engineering", mode: "Onsite", area: "Bengaluru", applyLink: "", description: "", skills: [] };
  if (kind === "talk") return { name: "", organiser: "", type: "TEDx", startDate: "", venue: "", area: "", applyLink: "", description: "", tags: [] };
  if (kind === "wellness") return { name: "", organiser: "", type: "Run", startDate: "", venue: "", area: "", applyLink: "", description: "", tags: [] };
  return { name: "", organiser: "", type: "Meetup", branches: ["CS & IT"], startDate: "", venue: "", area: "", applyLink: "", description: "", tags: [] };
}

function F({ label, wide, hint, children }) {
  return <label className={`adm-f${wide ? " wide" : ""}`}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export default function ListingForm({ kind, data, onChange }) {
  const [json, setJson] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [jsonErr, setJsonErr] = useState("");
  const set = (patch) => onChange({ ...data, ...patch });
  const txt = (k) => ({ value: data[k] ?? "", onChange: (e) => set({ [k]: e.target.value }) });
  const isIntern = kind === "internship";

  if (json) return (
    <div className="adm-form">
      <textarea spellCheck="false" rows={Math.min(24, jsonText.split("\n").length + 1)} value={jsonText}
        onChange={(e) => { setJsonText(e.target.value); try { onChange(JSON.parse(e.target.value)); setJsonErr(""); } catch (er) { setJsonErr(er.message); } }} />
      {jsonErr && <p className="adm-err">JSON problem: {jsonErr}</p>}
      <button type="button" className="adm-link" disabled={!!jsonErr} onClick={() => setJson(false)}>Back to the form</button>
    </div>
  );

  return (
    <div className="adm-form">
      <div className="adm-grid">
        {isIntern ? <>
          <F label="Role *" wide><input {...txt("role")} /></F>
          <F label="Company *"><input {...txt("company")} /></F>
          <F label="Field">
            <input list="adm-intern-fields" {...txt("field")} />
            <datalist id="adm-intern-fields">{INTERN_FIELDS.map((f) => <option key={f} value={f} />)}</datalist>
          </F>
          <F label="Work mode"><select {...txt("mode")}>{MODES.map((m) => <option key={m}>{m}</option>)}</select></F>
          <F label="Area"><input {...txt("area")} placeholder="Bengaluru" /></F>
          <F label="Stipend"><input {...txt("stipend")} placeholder="e.g. ₹40,000 a month" /></F>
          <F label="Paid?"><select value={data.paid === true ? "yes" : data.paid === false ? "no" : ""} onChange={(e) => set({ paid: e.target.value === "" ? undefined : e.target.value === "yes" })}>
            <option value="">Not stated</option><option value="yes">Paid</option><option value="no">Unpaid</option></select></F>
          <F label="Duration"><input {...txt("duration")} placeholder="e.g. 6 months" /></F>
          <F label="Starts"><input type="date" {...txt("startDate")} /></F>
          <F label="Apply by"><input type="date" {...txt("applyDeadline")} /></F>
          <F label="Eligibility" wide><input {...txt("eligibility")} /></F>
          <F label="Skills" wide hint="Separate with commas"><input value={(data.skills || []).join(", ")} onChange={(e) => set({ skills: list(e.target.value) })} /></F>
        </> : <>
          <F label="Name *" wide><input {...txt("name")} /></F>
          <F label="Organiser *"><input {...txt("organiser")} /></F>
          {kind === "event" && <F label="Hosted by (company)" hint="Optional, e.g. Google"><input {...txt("company")} /></F>}
          <F label="Type">
            {kind === "talk" ? <input value="TEDx" disabled /> : (
              <select {...txt("type")}>{(kind === "wellness" ? WELLNESS_TYPES : EVENT_TYPES).map((x) => <option key={x}>{x}</option>)}</select>
            )}
          </F>
          <F label="Starts *"><input type="date" {...txt("startDate")} /></F>
          <F label="Ends" hint="Leave empty for one-day events"><input type="date" {...txt("endDate")} /></F>
          <F label="Time"><input {...txt("time")} placeholder="e.g. 10:00 AM – 5:00 PM" /></F>
          <F label="Venue"><input {...txt("venue")} placeholder="Leave empty if not announced" /></F>
          <F label="Area"><input {...txt("area")} placeholder="e.g. Koramangala" /></F>
          <F label="Venue not announced yet?"><select value={data.venueTBA ? "yes" : ""} onChange={(e) => set({ venueTBA: e.target.value === "yes" ? true : undefined })}>
            <option value="">No, venue is known</option><option value="yes">Yes, not announced</option></select></F>
          <F label="Cost"><select value={data.free === true ? "free" : data.free === false ? "paid" : ""} onChange={(e) => set({ free: e.target.value === "" ? undefined : e.target.value === "free" })}>
            <option value="">Not stated</option><option value="free">Free</option><option value="paid">Paid</option></select></F>
          <F label="Price" hint="Shown when it's paid"><input {...txt("price")} placeholder="e.g. ₹499 · tickets on KonfHub" /></F>
          <F label="Apply / register by"><input type="date" {...txt("applyDeadline")} /></F>
          {kind === "event" && <>
            <F label="Prize"><input {...txt("prize")} placeholder="Hackathons" /></F>
            <F label="Team size"><input {...txt("teamSize")} placeholder="e.g. 2–4" /></F>
          </>}
          {kind === "wellness" && <F label="Distances"><input {...txt("distances")} placeholder="e.g. 5K, 10K, 21K" /></F>}
          {kind === "event" && (
            <fieldset className="adm-f wide adm-checks">
              <legend>Fields</legend>
              {FIELDS.map((f) => (
                <label key={f}><input type="checkbox" checked={(data.branches || []).includes(f)}
                  onChange={(e) => set({ branches: e.target.checked ? [...(data.branches || []), f] : (data.branches || []).filter((x) => x !== f) })} /> {f}</label>
              ))}
            </fieldset>
          )}
          <F label="Tags" wide hint="Separate with commas, e.g. AI, students"><input value={(data.tags || []).join(", ")} onChange={(e) => set({ tags: list(e.target.value) })} /></F>
        </>}
        <F label="Official link *" wide><input type="url" {...txt("applyLink")} placeholder="https://" /></F>
        <F label="Description *" wide><textarea rows={3} {...txt("description")} /></F>
      </div>
      <button type="button" className="adm-link" onClick={() => { setJsonText(JSON.stringify(data, null, 2)); setJson(true); }}>Edit as JSON instead</button>
    </div>
  );
}

// Tidies a listing before saving: drops empty fields and fills the ones the site expects.
export function prepare(kind, d) {
  const x = clean(d);
  if (!x.area) x.area = "Bengaluru";
  if (kind !== "internship") {
    if (!x.venue) { x.venue = "Venue to be announced"; x.venueTBA = true; }
    if (kind === "talk") x.type = "TEDx";
  }
  return x;
}
