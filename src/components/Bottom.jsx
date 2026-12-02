// "List yours" form (saves to Supabase as pending), footer and the rotating badge.
import { useState } from "react";
import { useLang, Html } from "../lib/i18n";
import { Icon } from "../lib/ui";
import { supabase } from "../lib/supabase";
import { buildSubmission, CATEGORIES, FIELDS, MODES } from "../lib/submission";

const EMPTY = { category: "", title: "", organiser: "", applyLink: "", startDate: "", endDate: "", venue: "", area: "", field: "", mode: "", description: "", website: "" };

function Sel({ id, name, value, onChange, first, options, labelOf }) {
  return (
    <span className="select-wrap">
      <select id={id} name={name} value={value} onChange={onChange}>
        <option value="">{first}</option>
        {options.map((o) => <option key={o} value={o}>{labelOf(o)}</option>)}
      </select>
      <Icon name="chevron" />
    </span>
  );
}

export function SubmitForm() {
  const { t, tv } = useLang();
  const [f, setF] = useState(EMPTY);
  const [status, setStatus] = useState({ kind: "", msg: "" });
  const [busy, setBusy] = useState(false);
  const on = (e) => setF((p) => ({ ...p, [e.target.name]: e.target.value }));
  const isIntern = f.category === "Internship";

  async function submit(ev) {
    ev.preventDefault();
    if (f.website) { setF(EMPTY); setStatus({ kind: "ok", msg: t("form.ok") }); return; } // spam trap
    const { row, errors } = buildSubmission(f);
    if (errors) { setStatus({ kind: "err", msg: errors.map((k) => t(k)).join(" ") }); return; }
    if (!supabase) { setStatus({ kind: "err", msg: t("form.off") }); return; }
    setBusy(true);
    setStatus({ kind: "", msg: t("form.sending") });
    const { error } = await supabase.from("listings").insert(row);
    setBusy(false);
    if (error) { console.error(error); setStatus({ kind: "err", msg: t("form.err") }); return; }
    setF(EMPTY);
    setStatus({ kind: "ok", msg: t("form.ok") });
  }

  return (
    <section className="cta dark" id="submit">
      <div className="wrap">
        <Html as="h2" k="cta.h2" />
        <p>{t("cta.p")}</p>
        <form className="submit-form" noValidate onSubmit={submit}>
          <div className="form-grid">
            <label className="fld"><span>{t("form.category")}</span>
              <Sel id="sf-category" name="category" value={f.category} onChange={on} first={t("form.choose")} options={CATEGORIES} labelOf={(v) => tv("type", v)} /></label>
            <label className="fld"><span>{t("form.title")}</span><input name="title" value={f.title} onChange={on} required maxLength={140} placeholder={t("form.titlePh")} /></label>
            <label className="fld"><span>{t("form.organiser")}</span><input name="organiser" value={f.organiser} onChange={on} required maxLength={120} /></label>
            <label className="fld"><span>{t("form.link")}</span><input name="applyLink" type="url" value={f.applyLink} onChange={on} required maxLength={400} placeholder="https://" /></label>
            {!isIntern && <>
              <label className="fld"><span>{t("form.start")}</span><input name="startDate" type="date" value={f.startDate} onChange={on} /></label>
              <label className="fld"><span>{t("form.end")}</span><input name="endDate" type="date" value={f.endDate} onChange={on} /></label>
            </>}
            <label className="fld"><span>{t("form.venue")}</span><input name="venue" value={f.venue} onChange={on} maxLength={160} placeholder={t("form.venuePh")} /></label>
            <label className="fld"><span>{t("form.area")}</span><input name="area" value={f.area} onChange={on} maxLength={60} placeholder={t("form.areaPh")} /></label>
            <label className="fld"><span>{t("form.field")}</span>
              <Sel id="sf-field" name="field" value={f.field} onChange={on} first={t("form.fieldNone")} options={FIELDS} labelOf={(v) => tv("field", v)} /></label>
            {isIntern && (
              <label className="fld"><span>{t("form.mode")}</span>
                <Sel id="sf-mode" name="mode" value={f.mode} onChange={on} first={t("form.modeNone")} options={MODES} labelOf={(v) => tv("mode", v)} /></label>
            )}
            <label className="fld fld-wide"><span>{t("form.desc")}</span><textarea name="description" value={f.description} onChange={on} required maxLength={500} rows={3} /></label>
            <label className="hp" aria-hidden="true">Website <input name="website" value={f.website} onChange={on} tabIndex={-1} autoComplete="off" /></label>
          </div>
          <p className="form-note">{t("form.note")}</p>
          <button className="btn" type="submit" disabled={busy}><Icon name="arrow" /><span>{t("form.submit")}</span></button>
          <p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.msg}</p>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const links = [["why", "nav.why"], ["browse", "nav.browse"], ["events", "nav.events"], ["internships", "nav.internships"], ["talks", "footer.tedx"], ["wellness", "nav.wellness"]];
  return (
    <footer className="site-footer dark">
      <div className="wrap footer-inner">
        <span className="wordmark wordmark-xl" aria-label="BLRPULSE"><span className="wm-blr">BLR</span><span className="wm-pulse">PULSE</span></span>
        <div className="footer-col">
          <h3>{t("footer.nav")}</h3>
          {links.map(([id, k]) => <a key={id} href={`#${id}`}>{t(k)}</a>)}
        </div>
        <div className="footer-col">
          <h3>{t("footer.list")}</h3>
          <a href="#submit">{t("footer.submit")}</a>
        </div>
        <div className="footer-col">
          <h3>{t("footer.know")}</h3>
          <p>{t("footer.knowP")}</p>
        </div>
      </div>
      <div className="wrap footer-base">
        <p>{t("footer.made")}</p>
        <Html as="p" className="photo-credit" k="footer.credit" />
      </div>
    </footer>
  );
}

export function Badge() {
  const { t } = useLang();
  return (
    <a className="badge" href="#events" aria-label={t("badge.aria")}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs><path id="badge-circle" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" /></defs>
        <text className="badge-text"><textPath href="#badge-circle">{t("badge.text")}</textPath></text>
        <path className="badge-arrow" d="M50 38v24M40 53l10 10 10-10" />
      </svg>
    </a>
  );
}
