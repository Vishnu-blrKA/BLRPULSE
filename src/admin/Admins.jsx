// Add or remove admins. People who don't have an account yet are invited:
// they become an admin the first time they sign in at /admin with an email code.
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Admins({ me }) {
  const [rows, setRows] = useState(null);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    supabase.rpc("list_admins").then(({ data, error }) => (error ? setErr(error.message) : setRows(data)));
  }, [tick]);

  async function add(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const { data, error } = await supabase.rpc("add_admin", { new_email: email });
    setBusy(false);
    if (error) { setErr(error.message); return; }
    setMsg(data === "added"
      ? `${email} is now an admin. They can sign in at /admin with an email code.`
      : `${email} is invited. They become an admin the first time they sign in at /admin with an email code.`);
    setEmail("");
    setTick((n) => n + 1);
  }

  async function remove(target) {
    if (!confirm(`Remove admin access for ${target}?`)) return;
    setErr(""); setMsg("");
    const { error } = await supabase.rpc("remove_admin", { old_email: target });
    if (error) setErr(error.message); else setTick((n) => n + 1);
  }

  return (
    <div className="adm-over">
      <form className="adm-panel adm-addadmin" onSubmit={add}>
        <h2>Add an admin</h2>
        <p>Admins can approve, edit, publish and delete listings, verify organisers, and add or remove other admins. Only add people you trust.</p>
        <div>
          <input type="email" required placeholder="friend@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="adm-btn" disabled={busy}>Add admin</button>
        </div>
        {msg && <p className="adm-ok">{msg}</p>}
        <p className="adm-meta">Note: sign-in codes are sent through Resend's test sender, which can only email your own address. Until a domain is set up in Resend, other admins won't receive their codes.</p>
      </form>
      {err && <p className="adm-err">{err}</p>}
      <section className="adm-panel">
        <h2>Who has access</h2>
        {!rows ? <p>Loading…</p> : (
          <ul className="adm-orgs">
            {rows.map((r) => (
              <li key={r.email} className={`adm-org${r.status === "admin" ? " on" : ""}`}>
                <span><b>{r.email}</b><span className="adm-meta">{r.status === "admin" ? "Admin" : "Invited, hasn't signed in yet"}{r.email === me ? " · you" : ""}</span></span>
                {r.email !== me && <button className="adm-btn ghost" onClick={() => remove(r.email)}>{r.status === "admin" ? "Remove" : "Cancel invite"}</button>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
