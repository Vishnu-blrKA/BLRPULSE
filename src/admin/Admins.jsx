// "My account" (set or change your password) and managing other admins.
//   • Username admins: created here with a username and a temporary password (no email needed).
//     Creating accounts happens in the "admin-users" Supabase function, which holds the secret key.
//   • Email admins: added by email; people without an account are invited and become admins
//     the first time they sign in with an email code.
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { displayName, isUsername, tempPassword } from "./names";
import SignIns, { useLastSignIns, ago } from "./SignIns";

// Calls the admin-users function and returns its error message, if any.
async function callAdminUsers(body) {
  const { data, error } = await supabase.functions.invoke("admin-users", { body });
  if (!error) return { data };
  let message = error.message;
  try { message = (await error.context.json()).error || message; } catch (e) { /* keep the generic message */ }
  return { error: message };
}

function MyAccount({ me }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setMsg(""); setErr("");
    if (pw.length < 10) return setErr("Use at least 10 characters.");
    if (pw !== pw2) return setErr("The two passwords don't match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setErr(error.message);
    setPw(""); setPw2("");
    setMsg(`Saved. From now on you can sign in with ${isUsername(me) ? `the username “${displayName(me)}”` : "your email"} and this password.`);
  }
  return (
    <form className="adm-panel" onSubmit={save}>
      <h2>My account</h2>
      <p>Signed in as <b>{displayName(me)}</b>{isUsername(me) ? " (username)" : ""}. Set or change your password:</p>
      <div className="adm-grid">
        <label className="adm-f"><span>New password</span><input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <label className="adm-f"><span>Type it again</span><input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
      </div>
      <p className="adm-meta">At least 10 characters. Don't reuse a password from another site.</p>
      <div><button className="adm-btn" disabled={busy}>Save password</button></div>
      {msg && <p className="adm-ok">{msg}</p>}
      {err && <p className="adm-err">{err}</p>}
    </form>
  );
}

export default function Admins({ me, owner }) {
  const [rows, setRows] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState(() => tempPassword());
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  const last = useLastSignIns();

  useEffect(() => {
    if (!owner) return;
    supabase.rpc("list_admins").then(({ data, error }) => (error ? setErr(error.message) : setRows(data)));
  }, [tick, owner]);
  const done = (text) => { setMsg(text); setTick((n) => n + 1); };

  async function createUser(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const { data, error } = await callAdminUsers({ action: "create", username, password });
    setBusy(false);
    if (error) return setErr(error);
    done(`Created “${data.username}”. Give them the username and the password “${password}” in person. They can change it under My account.`);
    setUsername(""); setPassword(tempPassword());
  }

  async function resetPassword(target) {
    const pw = tempPassword();
    if (!confirm(`Set a new password for “${displayName(target)}”? Their old password will stop working.`)) return;
    setErr(""); setMsg("");
    const { error } = await callAdminUsers({ action: "reset", username: displayName(target), password: pw });
    if (error) return setErr(error);
    setMsg(`New password for “${displayName(target)}”: ${pw}. Pass it on in person; they can change it under My account.`);
  }

  async function addByEmail(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const { data, error } = await supabase.rpc("add_admin", { new_email: email });
    setBusy(false);
    if (error) return setErr(error.message);
    done(data === "added"
      ? `${email} is now an admin.`
      : `${email} is invited. They become an admin the first time they sign in with an email code.`);
    setEmail("");
  }

  async function remove(target) {
    if (!confirm(`Remove admin access for ${displayName(target)}?`)) return;
    setErr(""); setMsg("");
    const { error } = await supabase.rpc("remove_admin", { old_email: target });
    if (error) setErr(error.message); else done(`Removed ${displayName(target)}.`);
  }

  // Only the site owner manages admins (enforced in the database and the admin-users function too).
  if (!owner) return (
    <div className="adm-over">
      <MyAccount me={me} />
      <p className="adm-panel adm-meta">Adding or removing admins, resetting passwords and the sign-in history are managed by the site owner.</p>
    </div>
  );

  return (
    <div className="adm-over">
      <MyAccount me={me} />

      <form className="adm-panel adm-addadmin" onSubmit={createUser}>
        <h2>Add an admin with a username</h2>
        <p>Best for friends: no email needed. Pick a username, then give them the username and password yourself (in person or on a call). Admins can approve, edit, publish and delete listings and verify organisers. Only you, the owner, can add or remove admins and see the sign-in history.</p>
        <div>
          <input required placeholder="username, e.g. rahul" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))} autoCapitalize="none" spellCheck="false" />
          <input required value={password} onChange={(e) => setPassword(e.target.value)} aria-label="Temporary password" />
          <button type="button" className="adm-btn ghost" onClick={() => setPassword(tempPassword())}>New password</button>
          <button className="adm-btn" disabled={busy}>Create admin</button>
        </div>
      </form>

      <form className="adm-panel adm-addadmin" onSubmit={addByEmail}>
        <h2>Or add an admin by email</h2>
        <div>
          <input type="email" required placeholder="friend@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="adm-btn ghost" disabled={busy}>Add by email</button>
        </div>
        <p className="adm-meta">They sign in with an email code. Until a domain is set up in Resend, codes only reach your own email, so use a username for friends for now.</p>
      </form>

      {msg && <p className="adm-ok adm-panel">{msg}</p>}
      {err && <p className="adm-err adm-panel">{err}</p>}

      <section className="adm-panel">
        <h2>Who has access</h2>
        {!rows ? <p>Loading…</p> : (
          <ul className="adm-orgs">
            {rows.map((r) => (
              <li key={r.email} className={`adm-org${r.status !== "invited" ? " on" : ""}`}>
                <span><b>{displayName(r.email)}</b>
                  <span className="adm-meta">{r.status === "owner" ? "Owner" : r.status === "admin" ? (isUsername(r.email) ? "Admin · username" : "Admin · email") : "Invited, hasn't signed in yet"}{r.email === me ? " · you" : ""}{r.status !== "invited" ? ` · ${last[r.email] ? `last signed in ${ago(last[r.email])}` : "no sign-ins recorded yet"}` : ""}</span></span>
                <span className="adm-actions">
                  {r.status === "admin" && isUsername(r.email) && r.email !== me && <button className="adm-btn ghost" onClick={() => resetPassword(r.email)}>Reset password</button>}
                  {r.email !== me && r.status !== "owner" && <button className="adm-btn ghost" onClick={() => remove(r.email)}>{r.status === "admin" ? "Remove" : "Cancel invite"}</button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SignIns />
    </div>
  );
}
