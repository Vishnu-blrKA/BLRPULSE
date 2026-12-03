import { useLang } from "../lib/i18n";
import { Icon, Tedx, mapsURL } from "../lib/ui";
import { parse, ymd, endOf, isPast, isOpen, internOpen, daysUntil } from "../lib/dates";
import { useUpvoteContext, organiserKey } from "../lib/upvotes";
import { useIsVerified } from "../lib/verified";

// Green tick for organisers and companies an admin has verified.
function Verified({ name }) {
  const { t } = useLang();
  if (!useIsVerified(name)) return null;
  return (
    <span className="verified" title={t("ver.title")}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="m7 12.5 3.2 3.2L17 9" /></svg>
      <span className="sr-only">{t("ver.title")}</span>
    </span>
  );
}

// "▲ 34": total upvotes across this organiser's past events.
function OrganiserScore({ name }) {
  const { t } = useLang();
  const up = useUpvoteContext();
  const n = up?.byOrganiser[organiserKey(name)];
  if (!n) return null;
  return <span className="org-score" title={t("up.orgTitle", { n })}><Icon name="up" />{n}<span className="sr-only"> {t("up.orgTitle", { n })}</span></span>;
}

// Upvote button for an event that has started or ended: "was it well run?".
function UpvoteButton({ e }) {
  const { t } = useLang();
  const up = useUpvoteContext();
  if (!up || !e.id || String(e.id).startsWith("dev-") || daysUntil(e.startDate) > 0) return null;
  const on = up.mine.has(e.id);
  const n = up.totals[e.id] || 0;
  return (
    <span className="upvote-wrap">
      <button type="button" className="upvote" aria-pressed={on} disabled={up.busy.has(e.id)} onClick={() => up.toggle(e.id)}
        title={t(on ? "up.undo" : "up.ask")} aria-label={t(on ? "up.undoAria" : "up.aria", { name: e.name, n })}>
        <Icon name="up" /><b>{n}</b><span>{t(on ? "up.done" : "up.label")}</span>
      </button>
      {up.error === e.id && <span className="upvote-err" role="status">{t("up.err")}</span>}
    </span>
  );
}

function Deadline({ date }) {
  const { t, fmt } = useLang();
  if (!date) return null;
  const n = daysUntil(date);
  const d = fmt(date);
  if (n < 0) return <div className="deadline closed"><Icon name="lock" />{t("dl.closed")}</div>;
  if (n === 0) return <div className="deadline soon"><Icon name="clock" />{t("dl.today")}</div>;
  if (n <= 7) return <div className="deadline soon"><Icon name="clock" />{t(n === 1 ? "dl.left1" : "dl.left", { n, date: d })}</div>;
  return <div className="deadline open"><Icon name="check" />{t("dl.by", { date: d })}</div>;
}

function calendarURL(e) {
  const end = parse(endOf(e));
  end.setDate(end.getDate() + 1); // all-day events use an exclusive end date
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: e.name,
    dates: `${ymd(parse(e.startDate))}/${ymd(end)}`,
    details: `${e.description}\n\nApply: ${e.applyLink}`,
    location: `${e.venue}, ${e.area}, Bengaluru`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

// Small embedded map, lazy-loaded so maps only load as cards scroll into view.
function MapTile({ e }) {
  const { t } = useLang();
  if (e.venueTBA) return <div className="card-map card-map-empty"><Icon name="pin" /><span>{t("card.venueTBA")}</span></div>;
  const q = encodeURIComponent(`${e.venue}, ${e.area}, Bengaluru`);
  return (
    <iframe className="card-map" title={t("card.mapOf", { name: e.venue })} loading="lazy"
      referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`} />
  );
}

export function EventCard({ e, idPrefix = "l" }) {
  const { t, tv, fmt } = useLang();
  const start = parse(e.startDate);
  const range = e.endDate && e.endDate !== e.startDate ? `${fmt(e.startDate)} – ${fmt(e.endDate)}` : fmt(e.startDate);
  const open = isOpen(e);
  const past = isPast(e);
  const cost = e.free === true ? t("card.freeEntry") : e.price || (e.free === false ? t("card.paid") : t("card.costOfficial"));
  return (
    <article className="card" id={`${idPrefix}-${e.id}`} data-type={e.type}>
      <div className="card-top">
        <div className="pills">
          <span className="type-pill"><Icon name={e.type} /><span><Tedx>{tv("type", e.type)}</Tedx></span></span>
          {e.free && <span className="free-pill">{t("card.free")}</span>}
        </div>
        <div className="date-badge" aria-hidden="true">
          <span className="m">{t("months")[start.getMonth()]}</span><span className="d">{start.getDate()}</span>
        </div>
      </div>
      {e.company && <div className="host"><Icon name="building" />{t("card.hostedBy")} <b>{e.company}</b><Verified name={e.company} /></div>}
      <h3><Tedx>{e.name}</Tedx></h3>
      <p className="organiser">{t("card.by", { name: e.organiser })}<Verified name={e.organiser} /> <OrganiserScore name={e.organiser} /></p>
      <p className="desc">{e.description}</p>
      {e.branches?.length > 0 && (
        <div className="branches"><span className="sr-only">{t("card.fields")} </span>
          {e.branches.map((b) => <span key={b}>{tv("field", b)}</span>)}
        </div>
      )}
      <ul className="meta">
        <li><Icon name="calendar" /><span>{range}{e.time ? ` · ${e.time}` : ""}</span></li>
        <li><Icon name="pin" /><span>{e.venueTBA
          ? `${e.venue} · ${e.area}`
          : <a href={mapsURL(`${e.venue}, ${e.area}`)} target="_blank" rel="noopener">{e.venue}, {e.area}<Icon name="external" /></a>}</span></li>
        <li><Icon name="ticket" /><span>{cost}</span></li>
        {e.prize && <li><Icon name="trophy" /><span>{e.prize}</span></li>}
        {e.teamSize && <li><Icon name="users" /><span>{t("card.teams", { n: e.teamSize })}</span></li>}
        {e.distances && <li><Icon name="Run" /><span>{e.distances}</span></li>}
      </ul>
      <MapTile e={e} />
      <Deadline date={e.applyDeadline} />
      <div className="tags">{(e.tags || []).map((tag) => <span className="tag" key={tag}>#{tag}</span>)}</div>
      <div className="card-actions">
        {open
          ? <a className="btn" href={e.applyLink} target="_blank" rel="noopener">{t("card.apply")}<Icon name="external" /></a>
          : <span className="btn" aria-disabled="true">{past ? t("card.ended") : t("card.closed")}</span>}
        <UpvoteButton e={e} />
        {!past && (
          <a className="btn-ghost" href={calendarURL(e)} target="_blank" rel="noopener" aria-label={t("card.calendarAria", { name: e.name })}>
            <Icon name="calendarPlus" /><span>{t("card.calendar")}</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function InternCard({ i }) {
  const { t, tv, fmt } = useLang();
  const open = internOpen(i);
  const initials = i.company.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const slug = String(i.mode).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <article className="card intern" id={`l-${i.id}`} data-type="Internship">
      <div className="card-top">
        <div className="company">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <span><b>{i.company}<Verified name={i.company} /></b><span className="field">{tv("field", i.field)}</span></span>
        </div>
        <span className={`mode-pill mode-${slug}`}>{tv("mode", i.mode)}</span>
      </div>
      <h3>{i.role}</h3>
      <p className="desc">{i.description}</p>
      <ul className="meta">
        <li><Icon name="wallet" /><span className={i.paid ? "stipend" : ""}>{i.stipend || (i.paid ? t("intern.paid") : t("intern.unpaid"))}</span></li>
        <li><Icon name="hourglass" /><span>{i.duration}{i.startDate ? ` · ${t("intern.starts", { date: fmt(i.startDate) })}` : ""}</span></li>
        <li><Icon name="pin" /><span>{i.mode === "Remote" ? t("intern.remote") : <>{tv("mode", i.mode)} · <a href={mapsURL(`${i.company} office, ${i.area}`)} target="_blank" rel="noopener">{i.area}<Icon name="external" /></a></>}</span></li>
        {i.eligibility && <li><Icon name="grad" /><span>{i.eligibility}</span></li>}
      </ul>
      <Deadline date={i.applyDeadline} />
      <div className="tags">{(i.skills || []).map((s) => <span className="tag" key={s}>{s}</span>)}</div>
      <div className="card-actions">
        {open
          ? <a className="btn" href={i.applyLink} target="_blank" rel="noopener">{t("intern.apply")}<Icon name="external" /></a>
          : <span className="btn" aria-disabled="true">{t("card.closed")}</span>}
      </div>
    </article>
  );
}
