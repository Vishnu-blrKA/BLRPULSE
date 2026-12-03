// Sign-in history: who signed in, when, how, and from which device and IP address.
// Rows come from the admin_sign_ins table (filled by a database trigger; see supabase/sign-in-log.sql).
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { displayName } from "./names";

const METHOD = { password: "Password", otp: "Email code", magiclink: "Email link", email_signup: "Email sign-up" };

// "Chrome on Mac", "Safari on iPhone"… from the browser's user agent text.
export function device(ua = "") {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Brave/.test(ua) ? "Brave"
    : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /curl|node|deno/i.test(ua) ? "Script" : "Browser";
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android"
    : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export function ago(iso) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 48 * 60) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} days ago`;
}
const when = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// Latest sign-in per email, for the "Who has access" list.
export function useLastSignIns() {
  const [last, setLast] = useState({});
  useEffect(() => {
    supabase.from("admin_sign_ins").select("email, signed_in_at").order("signed_in_at", { ascending: false }).limit(500)
      .then(({ data }) => {
        const m = {};
        for (const r of data || []) if (!m[r.email]) m[r.email] = r.signed_in_at;
        setLast(m);
      });
  }, []);
  return last;
}

export default function SignIns() {
  const [rows, setRows] = useState(null);
  const [who, setWho] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    supabase.from("admin_sign_ins").select("*").order("signed_in_at", { ascending: false }).limit(200)
      .then(({ data, error }) => (error ? setErr(error.message) : setRows(data)));
  }, []);

  if (err) return <p className="adm-err adm-panel">{err}</p>;
  const people = rows ? [...new Set(rows.map((r) => r.email))] : [];
  const shown = (rows || []).filter((r) => !who || r.email === who);

  return (
    <section className="adm-panel">
      <div className="adm-panel-head">
        <h2>Sign-in history</h2>
        {people.length > 1 && (
          <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Show sign-ins for">
            <option value="">Everyone</option>
            {people.map((p) => <option key={p} value={p}>{displayName(p)}</option>)}
          </select>
        )}
      </div>
      <p className="adm-meta">Every sign-in to the admin page, newest first (last 200). Times are in your local time.</p>
      {!rows ? <p>Loading…</p> : !shown.length ? <p>No sign-ins recorded yet. New sign-ins appear here from now on.</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>When</th><th>Who</th><th>How</th><th>Device</th><th>IP address</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td title={new Date(r.signed_in_at).toString()}>{when(r.signed_in_at)}<span className="adm-meta"> · {ago(r.signed_in_at)}</span></td>
                  <td>{displayName(r.email)}{!r.was_admin && <span className="adm-flag" title="This account wasn't an admin when it signed in"> not admin</span>}</td>
                  <td>{METHOD[r.method] || r.method}</td>
                  <td title={r.user_agent || ""}>{device(r.user_agent)}</td>
                  <td>{r.ip || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
