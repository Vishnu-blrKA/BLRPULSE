// /admin: sign in with a username (or email) and password, or with a 6-digit email code; then manage listings.
// Only people listed in the `admins` table can see pending rows or change anything;
// the database enforces that (row level security), not this page.
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { organiserKey } from "../lib/upvotes";
import ListingForm, { KINDS, blank, prepare, problems } from "./ListingForm";
import Overview from "./Overview";
import Admins from "./Admins";
import { toLogin, displayName } from "./names";
import "./admin.css";

const TABS = [["overview", "Overview"], ["pending", "Pending"], ["published", "Published"], ["closed", "Closed"], ["rejected", "Rejected"], ["organisers", "Organisers"], ["admins", "Admins"]];
const LISTING_TABS = ["pending", "published", "closed", "rejected"];
const title = (r) => r.data.name || r.data.role || "(untitled)";

function SignIn() {
  const [mode, setMode] = useState("password");
  return mode === "password"
    ? <PasswordSignIn onCode={() => setMode("code")} />
    : <CodeSignIn onPassword={() => setMode("password")} />;
}

function PasswordSignIn({ onCode }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email: toLogin(id), password });
    setBusy(false);
    if (error) setMsg(/invalid/i.test(error.message) ? "Wrong username or password." : error.message);
  }
  return (
    <form className="adm-card" onSubmit={submit}>
      <h2>Sign in</h2>
      <label className="adm-f"><span>Username or email</span>
        <input required value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" /></label>
      <label className="adm-f"><span>Password</span>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
      <button className="adm-btn" type="submit" disabled={busy}>Sign in</button>
      {msg && <p className="adm-err">{msg}</p>}
      <p className="adm-msg">No password yet, or forgot it? <button type="button" className="adm-link" onClick={onCode}>Sign in with an email code</button></p>
    </form>
  );
}

// Two steps: email → a 6-digit code arrives (the email also has a sign-in link) → enter the code.
function CodeSignIn({ onPassword }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function send(e) {
    e?.preventDefault();
    setBusy(true);
    setMsg("Sending…");
    // Only people invited from the Admins tab may create an account here.
    const { data: invited } = await supabase.rpc("is_invited_admin", { check_email: email.trim() });
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: !!invited },
    });
    setBusy(false);
    if (error) { setMsg(`Couldn't send the code: ${error.message}`); return; }
    setSent(true);
    setCode("");
    setMsg(`We sent a 6-digit code to ${email.trim()}. It works for one hour.`);
  }

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("Checking…");
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setMsg(/expired|invalid/i.test(error.message) ? "That code is wrong or has expired. Check it, or send a new one." : error.message);
    // On success the page switches to the dashboard by itself (onAuthStateChange).
  }

  if (!sent) return (
    <form className="adm-card" onSubmit={send}>
      <h2>Sign in</h2>
      <p>We'll email you a 6-digit code.</p>
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
      <button className="adm-btn" type="submit" disabled={busy}>Email me a code</button>
      {msg && <p className="adm-msg">{msg}</p>}
      <p className="adm-msg"><button type="button" className="adm-link" onClick={onPassword}>Sign in with a password instead</button></p>
    </form>
  );

  return (
    <form className="adm-card" onSubmit={verify}>
      <h2>Enter your code</h2>
      <p className="adm-msg">{msg}</p>
      <input className="adm-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus
        value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" aria-label="6-digit code" />
      <button className="adm-btn" type="submit" disabled={busy || code.length !== 6}>Sign in</button>
      <p className="adm-msg">
        <button type="button" className="adm-link" disabled={busy} onClick={send}>Send a new code</button>
        {" · "}
        <button type="button" className="adm-link" onClick={() => { setSent(false); setMsg(""); }}>Use a different email</button>
      </p>
    </form>
  );
}

function Row({ r, onChanged }) {
  const [data, setData] = useState(r.data);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(data) !== JSON.stringify(r.data);

  async function update(patch) {
    setErr("");
    const d = prepare(r.kind, data);
    // Anything going live (or already live) must be complete; rejecting or closing is always allowed.
    const goingLive = patch.status === "published" || (r.status === "published" && !patch.status);
    const p = goingLive ? problems(r.kind, d) : [];
    if (p.length) { setErr(p.join(" ")); setOpen(true); return; }
    setBusy(true);
    const { error } = await supabase.from("listings").update({ data: d, ...patch }).eq("id", r.id);
    setBusy(false);
    if (error) setErr(error.message); else onChanged();
  }
  async function remove() {
    if (!confirm(`Delete "${title(r)}" for good? This can't be undone.`)) return;
    const { error } = await supabase.from("listings").delete().eq("id", r.id);
    if (error) setErr(error.message); else onChanged();
  }

  const link = r.data.applyLink;
  return (
    <article className="adm-row">
      <header>
        <span className={`adm-kind k-${r.kind}`}>{r.kind}</span>
        <b>{title({ data })}</b>
        <span className="adm-meta">{data.organiser || data.company} · {data.startDate || data.applyDeadline || "no date"} · {r.source} · added {new Date(r.submitted_at).toLocaleDateString()}</span>
      </header>
      {link && <a href={link} target="_blank" rel="noopener noreferrer">{link}</a>}
      {!open && <p>{data.description}</p>}
      <button type="button" className="adm-link" onClick={() => setOpen(!open)}>{open ? "Close the form" : "Edit details"}</button>
      {open && <ListingForm kind={r.kind} data={data} onChange={setData} />}
      <div className="adm-actions">
        {r.status !== "published" && <button className="adm-btn" disabled={busy} onClick={() => update({ status: "published" })}>{r.status === "pending" ? "Approve & publish" : "Publish again"}</button>}
        {(r.status === "published" || dirty) && <button className={`adm-btn${r.status === "published" ? "" : " ghost"}`} disabled={busy || !dirty} onClick={() => update({})}>Save changes</button>}
        {dirty && <button className="adm-btn ghost" disabled={busy} onClick={() => setData(r.data)}>Undo changes</button>}
        {r.status === "published" && <button className="adm-btn ghost" disabled={busy} onClick={() => update({ status: "closed" })}>Unpublish</button>}
        {r.status === "pending" && <button className="adm-btn ghost" disabled={busy} onClick={() => update({ status: "rejected" })}>Reject</button>}
        {r.status !== "pending" && r.status !== "published" && <button className="adm-btn ghost" onClick={remove}>Delete</button>}
      </div>
      {err && <p className="adm-err">{err}</p>}
    </article>
  );
}

// "Add listing": pick a kind, fill the form, publish straight away or keep it pending.
function NewListing({ onDone, onCancel }) {
  const [kind, setKind] = useState("event");
  const [data, setData] = useState(() => blank("event"));
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(status) {
    setErr("");
    const d = prepare(kind, data);
    const p = problems(kind, d);
    if (p.length) { setErr(p.join(" ")); return; }
    setBusy(true);
    const { error } = await supabase.from("listings").insert({ kind, status, source: "admin", data: d });
    setBusy(false);
    if (error) setErr(error.message); else onDone(status);
  }

  return (
    <section className="adm-row adm-new">
      <header><b>Add a listing</b></header>
      <div className="adm-kinds" role="group" aria-label="Kind of listing">
        {KINDS.map(([k, l]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setData(blank(k)); setErr(""); }}>{l}</button>
        ))}
      </div>
      <ListingForm key={kind} kind={kind} data={data} onChange={setData} />
      <div className="adm-actions">
        <button className="adm-btn" disabled={busy} onClick={() => save("published")}>Publish now</button>
        <button className="adm-btn ghost" disabled={busy} onClick={() => save("pending")}>Save as pending</button>
        <button className="adm-btn ghost" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
      {err && <p className="adm-err">{err}</p>}
    </section>
  );
}

// Every organiser and company in published listings, with a Verify button (green tick on the site).
function Organisers({ q }) {
  const [rows, setRows] = useState(null);
  const [verified, setVerified] = useState(new Map());
  const [err, setErr] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    (async () => {
      const [l, v, u] = await Promise.all([
        supabase.from("listings").select("id, kind, data").eq("status", "published"),
        supabase.from("verified_organisers").select("key, name"),
        supabase.rpc("upvote_totals"),
      ]);
      if (l.error || v.error) { setErr((l.error || v.error).message); return; }
      const votes = Object.fromEntries((u.data || []).map((r) => [r.listing_id, Number(r.votes)]));
      const by = new Map();
      for (const r of l.data) {
        for (const name of [r.data.organiser, r.data.company]) {
          if (!name) continue;
          const k = organiserKey(name);
          const o = by.get(k) || { key: k, name, listings: 0, upvotes: 0, kinds: new Set() };
          o.listings += 1;
          o.upvotes += name === r.data.organiser ? votes[r.id] || 0 : 0;
          o.kinds.add(r.kind);
          by.set(k, o);
        }
      }
      setVerified(new Map(v.data.map((x) => [x.key, x.name])));
      setRows([...by.values()]);
    })();
  }, [tick]);

  async function toggle(o) {
    setErr("");
    const { error } = verified.has(o.key)
      ? await supabase.from("verified_organisers").delete().eq("key", o.key)
      : await supabase.from("verified_organisers").insert({ key: o.key, name: o.name });
    if (error) setErr(error.message); else setTick((n) => n + 1);
  }

  if (!rows) return <p>{err || "Loading organisers…"}</p>;
  const shown = rows
    .filter((o) => !q || o.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => verified.has(b.key) - verified.has(a.key) || b.upvotes - a.upvotes || b.listings - a.listings || a.name.localeCompare(b.name));
  return (
    <>
      <p className="adm-count">{shown.length} organisers and companies · {verified.size} verified. Verified ones get a green ✓ on the site.</p>
      {err && <p className="adm-err">{err}</p>}
      <div className="adm-orgs">
        {shown.map((o) => (
          <div key={o.key} className={`adm-org${verified.has(o.key) ? " on" : ""}`}>
            <span><b>{o.name}</b>{verified.has(o.key) && <span className="adm-tick" aria-label="verified"> ✓</span>}
              <span className="adm-meta">{o.listings} listing{o.listings === 1 ? "" : "s"} · {[...o.kinds].join(", ")}{o.upvotes ? ` · ▲ ${o.upvotes}` : ""}</span></span>
            <button className={`adm-btn${verified.has(o.key) ? " ghost" : ""}`} onClick={() => toggle(o)}>{verified.has(o.key) ? "Remove tick" : "Verify"}</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Dashboard({ session }) {
  const [isAdmin, setIsAdmin] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [tab, setTab] = useState("overview");
  const [adding, setAdding] = useState(false);
  const go = (t, filter = "") => { setTab(t); setQ(filter); window.scrollTo(0, 0); };
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(!!data));
    supabase.rpc("is_owner").then(({ data }) => setIsOwner(!!data));
  }, [session.user.id]);

  useEffect(() => {
    if (!isAdmin || !LISTING_TABS.includes(tab)) return;
    supabase.from("listings").select("*").eq("status", tab).order("submitted_at", { ascending: false })
      .then(({ data }) => setRows(data || []));
  }, [isAdmin, tab, tick]);

  if (isAdmin === null) return <p>Checking access…</p>;
  if (!isAdmin) return (
    <div className="adm-card">
      <h2>No admin access</h2>
      <p>{session.user.email} isn't on the admin list. Add it in Supabase (see README), then reload.</p>
      <button className="adm-btn ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div>
  );

  const shown = rows.filter((r) => !q || JSON.stringify(r.data).toLowerCase().includes(q.toLowerCase()));

  // Publish every pending item currently shown (use the filter box to narrow it first).
  async function approveAll() {
    if (!confirm(`Publish all ${shown.length} items shown? They go live on the site straight away.`)) return;
    const { error } = await supabase.from("listings").update({ status: "published" }).in("id", shown.map((r) => r.id));
    if (error) alert(error.message); else setTick((n) => n + 1);
  }
  return (
    <>
      <div className="adm-bar">
        <nav>{TABS.map(([v, l]) => <button key={v} aria-pressed={tab === v} onClick={() => go(v, "")}>{l}</button>)}</nav>
        {(LISTING_TABS.includes(tab) || tab === "organisers") && <input type="search" placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} />}
        <button className="adm-btn" onClick={() => setAdding(!adding)}>{adding ? "Close" : "+ Add listing"}</button>
        <span>{displayName(session.user.email)} · <button className="adm-link" onClick={() => supabase.auth.signOut()}>Sign out</button></span>
      </div>
      {adding && <NewListing onCancel={() => setAdding(false)} onDone={(status) => { setAdding(false); go(status); setTick((n) => n + 1); }} />}
      {tab === "overview" ? <Overview go={go} />
        : tab === "admins" ? <Admins me={session.user.email} owner={isOwner} />
        : tab === "organisers" ? <Organisers q={q} /> : <>
      <p className="adm-count">
        {shown.length} {tab}
        {tab === "pending" && shown.length > 1 && <> · <button className="adm-link" onClick={approveAll}>Approve all {shown.length}</button></>}
      </p>
      {shown.map((r) => <Row key={r.id + r.updated_at} r={r} onChanged={() => setTick((n) => n + 1)} />)}
      </>}
    </>
  );
}

export default function Admin() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    document.title = "BLRPULSE admin";
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <div className="adm">
      <h1><a href="/">BLR<span>PULSE</span></a> admin</h1>
      {!supabase
        ? <p className="adm-card">Supabase isn't configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).</p>
        // A guest session from upvoting on the main site doesn't count as signed in here.
        : session === undefined ? null : session && !session.user.is_anonymous ? <Dashboard session={session} /> : <SignIn />}
    </div>
  );
}
