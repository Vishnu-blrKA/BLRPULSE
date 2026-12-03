import { useState } from "react";
// The four listing sections: events, internships, TEDx talks and wellness.
import { useLang, Html } from "../lib/i18n";
import { Icon } from "../lib/ui";
import { EventCard, InternCard } from "./Cards";

function Select({ id, label, value, onChange, all, options, labelOf = (v) => v }) {
  const { t } = useLang();
  return (
    <div className="select-wrap">
      <label htmlFor={id} className="sr-only">{t(label)}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t(all)}</option>
        {options.map((o) => Array.isArray(o)
          ? <option key={o[0]} value={o[0]}>{t(o[1])}</option>
          : <option key={o} value={o}>{labelOf(o)}</option>)}
      </select>
      <Icon name="chevron" />
    </div>
  );
}

function Tabs({ label, value, onChange, tabs }) {
  const { t } = useLang();
  return (
    <div className="tabs" role="tablist" aria-label={t(label)}>
      {tabs.map(([v, k]) => (
        <button key={v} className="tab" role="tab" type="button" aria-selected={value === v} onClick={() => onChange(v)}>{t(k)}</button>
      ))}
    </div>
  );
}

function ClearBtn({ show, onClick }) {
  const { t } = useLang();
  if (!show) return null;
  return <button className="clear-btn" type="button" onClick={onClick}><Icon name="x" /><span>{t("clear")}</span></button>;
}

function Results({ list, one, many, render, emptyH, hint, onClear, loading }) {
  const { t } = useLang();
  if (loading) return <p className="result-count">{t("loading")}</p>;
  return (
    <>
      <p className="result-count" aria-live="polite">{list.length === 1 ? t(one) : t(many, { n: list.length })}</p>
      <div className="grid">{list.map(render)}</div>
      {list.length === 0 && (
        <div className="empty">
          <h3>{t(emptyH)}</h3>
          <p>{hint}</p>
          {onClear && <button className="btn-ghost" type="button" onClick={onClear}>{t("clearAll")}</button>}
        </div>
      )}
    </>
  );
}

function Head({ kicker, h2, children }) {
  return (
    <div className="section-head">
      {children}
      <Html as="p" className="kicker" k={kicker} />
      <Html as="h2" k={h2} />
    </div>
  );
}

export function Events({ list, s, set, types, areas, branches, loading }) {
  const { t, tv } = useLang();
  const clear = () => set({ q: "", type: "", branch: "", area: "", cost: "", trust: "" });
  const hint = s.trust && !s.q && !s.type && !s.branch && !s.area && !s.cost ? t("hint.events.trust") : s.q ? t("hint.events.q", { q: s.q }) : s.branch ? t("hint.events.field", { field: tv("field", s.branch) }) : t("hint.events");
  return (
    <main className="section dark" id="events">
      <div className="wrap">
        <Head kicker="events.kicker" h2="events.h2" />
        <div className="filterbar">
          <Tabs label="tab.when" value={s.when} onChange={(when) => set({ when })}
            tabs={[["upcoming", "tab.upcoming"], ["open", "tab.open"], ["past", "tab.past"]]} />
          <div className="selects">
            <Select id="type" label="f.type" all="f.allTypes" value={s.type} onChange={(type) => set({ type })} options={types} labelOf={(v) => tv("type", v)} />
            <Select id="branch" label="f.field" all="f.allFields" value={s.branch} onChange={(branch) => set({ branch })} options={branches} labelOf={(v) => tv("field", v)} />
            <Select id="area" label="f.area" all="f.allAreas" value={s.area} onChange={(area) => set({ area })} options={areas} />
            <Select id="cost" label="f.cost" all="f.costAll" value={s.cost} onChange={(cost) => set({ cost })} options={[["free", "f.costFree"], ["paid", "f.costPaid"]]} />
            <Select id="trust" label="f.trust" all="f.trustAll" value={s.trust} onChange={(trust) => set({ trust })} options={[["verified", "f.trustOnly"]]} />
            <ClearBtn show={!!(s.q || s.type || s.branch || s.area || s.cost || s.trust)} onClick={clear} />
          </div>
        </div>
        <Results list={list} one="count.event" many="count.events" render={(e) => <EventCard key={e.id} e={e} />}
          emptyH="events.emptyH" hint={hint} onClear={clear} loading={loading} />
      </div>
    </main>
  );
}

export function Internships({ list, s, set, fields, modes, loading }) {
  const { t, tv } = useLang();
  const clear = () => set({ q: "", field: "", mode: "", pay: "" });
  return (
    <section className="section light" id="internships">
      <div className="wrap">
        <Head kicker="interns.kicker" h2="interns.h2" />
        <div className="filterbar">
          <Tabs label="tab.status" value={s.istatus} onChange={(istatus) => set({ istatus })}
            tabs={[["open", "tab.openNow"], ["closed", "tab.closed"]]} />
          <div className="selects">
            <Select id="field" label="f.ifield" all="f.allFields" value={s.field} onChange={(field) => set({ field })} options={fields} labelOf={(v) => tv("field", v)} />
            <Select id="mode" label="f.mode" all="f.modeAll" value={s.mode} onChange={(mode) => set({ mode })} options={modes} labelOf={(v) => tv("mode", v)} />
            <Select id="pay" label="f.pay" all="f.payAll" value={s.pay} onChange={(pay) => set({ pay })} options={[["paid", "f.payPaid"]]} />
            <ClearBtn show={!!(s.q || s.field || s.mode || s.pay)} onClick={clear} />
          </div>
        </div>
        <Results list={list} one="count.intern" many="count.interns" render={(i) => <InternCard key={i.id} i={i} />}
          emptyH="interns.emptyH" hint={s.q ? t("hint.interns.q", { q: s.q }) : t("hint.interns")} onClear={clear} loading={loading} />
      </div>
    </section>
  );
}

// Upcoming events from organisers or companies an admin has verified. Hidden when there are none.
export function Trusted({ list }) {
  const { t } = useLang();
  const [all, setAll] = useState(false);
  if (!list.length) return null;
  const shown = all ? list : list.slice(0, 6);
  return (
    <section className="section light trusted" id="trusted">
      <div className="wrap">
        <Head kicker="trusted.kicker" h2="trusted.h2" />
        <p className="result-count">{list.length === 1 ? t("count.trusted1") : t("count.trusted", { n: list.length })}</p>
        <div className="grid">{shown.map((e) => <EventCard key={e.id} e={e} idPrefix="t" />)}</div>
        {list.length > 6 && (
          <p className="trusted-more">
            <button type="button" className="btn-ghost" onClick={() => setAll(!all)}>{all ? t("trusted.less") : t("trusted.all", { n: list.length })}</button>
          </p>
        )}
      </div>
    </section>
  );
}

export function Talks({ list, s, set, loading }) {
  const { t } = useLang();
  return (
    <section className="section dark" id="talks">
      <div className="wrap">
        <Head kicker="talks.kicker" h2="talks.h2">
          <img className="tedx-logo" src="/assets/tedx-logo.png" alt="TEDx" width="200" height="116" />
        </Head>
        <div className="filterbar">
          <Tabs label="tab.when" value={s.twhen} onChange={(twhen) => set({ twhen })} tabs={[["upcoming", "tab.upcoming"], ["past", "tab.past"]]} />
          <Html as="p" className="disclaimer" k="talks.disclaimer" />
        </div>
        <Results list={list} one="count.talk" many="count.talks" render={(e) => <EventCard key={e.id} e={e} />}
          emptyH="talks.emptyH" hint={t("talks.hint")} loading={loading} />
      </div>
    </section>
  );
}

export function Wellness({ list, s, set, wtypes, loading }) {
  const { t, tv } = useLang();
  const clear = () => set({ q: "", wtype: "" });
  return (
    <section className="section light" id="wellness">
      <div className="wrap">
        <Head kicker="well.kicker" h2="well.h2" />
        <div className="filterbar">
          <Tabs label="tab.when" value={s.wwhen} onChange={(wwhen) => set({ wwhen })} tabs={[["upcoming", "tab.upcoming"], ["past", "tab.past"]]} />
          <div className="selects">
            <Select id="wtype" label="f.wtype" all="f.wtypeAll" value={s.wtype} onChange={(wtype) => set({ wtype })} options={wtypes} labelOf={(v) => tv("type", v)} />
            <ClearBtn show={!!(s.q || s.wtype)} onClick={clear} />
          </div>
        </div>
        <Results list={list} one="count.wellOne" many="count.well" render={(e) => <EventCard key={e.id} e={e} />}
          emptyH="well.emptyH" hint={s.q ? t("hint.well.q", { q: s.q }) : t("hint.well")} onClear={clear} loading={loading} />
      </div>
    </section>
  );
}
