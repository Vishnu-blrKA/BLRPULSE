// Admin home: numbers at a glance and a short to-do list.
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { organiserKey } from "../lib/upvotes";

const ISO = (d) => d.toISOString().slice(0, 10);
const todayIST = () => ISO(new Date(Date.now() + 330 * 60000));
const addDays = (s, n) => ISO(new Date(Date.parse(s) + n * 86400000));
const KIND_LABEL = { event: "Events", internship: "Internships", talk: "TEDx", wellness: "Wellness" };
const nameOf = (r) => r.data.name || r.data.role || "(untitled)";

function ago(iso) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${m} min ago`;
  if (m < 48 * 60) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} days ago`;
}

// `go(tab, filterText)` switches the admin to a tab with the filter box filled in.
export default function Overview({ go }) {
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      const [l, u, run] = await Promise.all([
        supabase.from("listings").select("id, kind, status, source, data, submitted_at"),
        supabase.from("upvotes").select("listing_id, created_at"),
        fetch("https://api.github.com/repos/Vishnu-blrKA/BLRPULSE/actions/workflows/nightly-listings.yml/runs?per_page=1")
          .then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (l.error) { setErr(l.error.message); return; }
      const rows = l.data, votes = u.data || [];
      const today = todayIST(), week = addDays(today, 7), weekAgo = Date.now() - 7 * 86400000;
      const pub = rows.filter((r) => r.status === "published");
      const end = (r) => r.data.endDate || r.data.startDate;
      const byKind = {};
      for (const r of pub) {
        const upcoming = r.kind === "internship" ? !r.data.applyDeadline || r.data.applyDeadline >= today : end(r) >= today;
        if (upcoming) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
      }
      // Upvotes per listing, then per organiser.
      const perListing = {};
      for (const v of votes) perListing[v.listing_id] = (perListing[v.listing_id] || 0) + 1;
      const orgs = {};
      for (const r of pub) {
        const n = perListing[r.id];
        if (!n || !r.data.organiser) continue;
        const k = organiserKey(r.data.organiser);
        orgs[k] = orgs[k] || { name: r.data.organiser, n: 0 };
        orgs[k].n += n;
      }
      setS({
        pending: rows.filter((r) => r.status === "pending"),
        feedPending: rows.filter((r) => r.status === "pending" && r.source === "feed").length,
        formPending: rows.filter((r) => r.status === "pending" && r.source === "form").length,
        byKind,
        thisWeek: pub.filter((r) => r.kind !== "internship" && r.data.startDate >= today && r.data.startDate <= week)
          .sort((a, b) => a.data.startDate.localeCompare(b.data.startDate)),
        expiredInterns: pub.filter((r) => r.kind === "internship" && r.data.applyDeadline && r.data.applyDeadline < today),
        noVenue: pub.filter((r) => r.kind !== "internship" && r.data.venueTBA && end(r) >= today),
        oldEvents: pub.filter((r) => r.kind !== "internship" && end(r) < addDays(today, -60)),
        votes: votes.length,
        votesWeek: votes.filter((v) => Date.parse(v.created_at) >= weekAgo).length,
        topOrgs: Object.values(orgs).sort((a, b) => b.n - a.n).slice(0, 5),
        run: run?.workflow_runs?.[0] || null,
      });
    })();
  }, []);

  if (err) return <p className="adm-err">{err}</p>;
  if (!s) return <p>Loading overview…</p>;

  const todo = [
    s.pending.length && { text: `${s.pending.length} listing${s.pending.length === 1 ? "" : "s"} waiting for review${s.feedPending || s.formPending ? ` (${[s.feedPending && `${s.feedPending} from the feed`, s.formPending && `${s.formPending} from the form`].filter(Boolean).join(", ")})` : ""}`, act: () => go("pending", "") },
    s.expiredInterns.length && { text: `${s.expiredInterns.length} published internship${s.expiredInterns.length === 1 ? " is" : "s are"} past the apply-by date`, act: () => go("published", s.expiredInterns.length === 1 ? nameOf(s.expiredInterns[0]) : "") , items: s.expiredInterns },
    s.noVenue.length && { text: `${s.noVenue.length} upcoming event${s.noVenue.length === 1 ? " has" : "s have"} no venue yet`, items: s.noVenue },
    s.oldEvents.length && { text: `${s.oldEvents.length} event${s.oldEvents.length === 1 ? "" : "s"} ended over two months ago and could be unpublished`, items: s.oldEvents },
  ].filter(Boolean);

  return (
    <div className="adm-over">
      <div className="adm-stats">
        <button className="adm-stat hot" onClick={() => go("pending", "")}><b>{s.pending.length}</b><span>pending review</span></button>
        {Object.entries(KIND_LABEL).map(([k, l]) => (
          <button key={k} className="adm-stat" onClick={() => go("published", "")}><b>{s.byKind[k] || 0}</b><span>{l} live</span></button>
        ))}
        <div className="adm-stat"><b>{s.votes}</b><span>upvotes · {s.votesWeek} this week</span></div>
      </div>

      <section className="adm-panel">
        <h2>To do</h2>
        {todo.length ? (
          <ul className="adm-todo">
            {todo.map((x, i) => (
              <li key={i}>
                {x.act ? <button className="adm-link" onClick={x.act}>{x.text}</button> : <span>{x.text}</span>}
                {x.items && (
                  <ul>{x.items.slice(0, 6).map((r) => (
                    <li key={r.id}><button className="adm-link" onClick={() => go("published", nameOf(r))}>{nameOf(r)}</button></li>
                  ))}{x.items.length > 6 && <li>…and {x.items.length - 6} more</li>}</ul>
                )}
              </li>
            ))}
          </ul>
        ) : <p>All clear. Nothing needs attention.</p>}
      </section>

      <div className="adm-cols">
        <section className="adm-panel">
          <h2>Coming up in the next 7 days</h2>
          {s.thisWeek.length ? (
            <ul className="adm-list">{s.thisWeek.slice(0, 10).map((r) => (
              <li key={r.id}><span>{r.data.startDate.slice(5)}</span> <button className="adm-link" onClick={() => go("published", nameOf(r))}>{nameOf(r)}</button></li>
            ))}</ul>
          ) : <p>Nothing this week.</p>}
        </section>
        <section className="adm-panel">
          <h2>Most upvoted organisers</h2>
          {s.topOrgs.length ? (
            <ol className="adm-list">{s.topOrgs.map((o) => <li key={o.name}><b>▲ {o.n}</b> {o.name}</li>)}</ol>
          ) : <p>No upvotes yet.</p>}
          <button className="adm-link" onClick={() => go("organisers", "")}>Verify organisers →</button>
        </section>
      </div>

      <section className="adm-panel">
        <h2>Automatic updates</h2>
        {s.run ? (
          <p>
            Last run {ago(s.run.run_started_at || s.run.created_at)}:{" "}
            <b className={s.run.conclusion === "success" ? "adm-ok" : "adm-bad"}>
              {s.run.status !== "completed" ? "running now" : s.run.conclusion === "success" ? "✓ worked" : `✗ ${s.run.conclusion}`}
            </b>{" · "}
            <a href={s.run.html_url} target="_blank" rel="noopener noreferrer">see what it did</a>. It runs every 6 hours and adds new finds to Pending.
          </p>
        ) : <p>Couldn't check GitHub right now.</p>}
      </section>
    </div>
  );
}
