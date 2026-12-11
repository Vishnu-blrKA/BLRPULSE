// "Featured by BLRPULSE": a hand-picked event with its details and schedule.
// Counts down beforehand, says "Live now" while it's on, and disappears once it ends.
import { useLang, Html } from "../lib/i18n";
import { Icon, mapsURL } from "../lib/ui";
import { featuredCalendarURL, clock, isOnNow } from "../lib/featured";

function StatusPill({ status }) {
  const { t } = useLang();
  if (status.phase === "live") return <p className="feat-when live"><span className="live-dot" aria-hidden="true" />{t("feat.live")}</p>;
  const label = status.phase === "today" ? t("feat.today") : status.days === 1 ? t("feat.tomorrow") : t("feat.days", { n: status.days });
  return <p className="feat-when"><Icon name="hourglass" />{label}</p>;
}

export default function Featured({ list }) {
  const { t, lang, fmt } = useLang();
  if (!list.length) return null;

  return (
    <section className="section featured" id="featured">
      <div className="wrap">
        <div className="section-head">
          <Html as="p" className="kicker" k="feat.kicker" />
          <Html as="h2" k="feat.h2" />
        </div>
        {list.map((f) => {
          const tx = f.text[lang] || f.text.en;
          const place = `${f.venue}, ${f.area}`;
          const live = f.status.phase === "live";
          return (
            <article className={`feat${live ? " is-live" : ""}${f.video ? " has-video" : ""}`} key={f.id} aria-labelledby={`feat-${f.id}`}>
              <div className="feat-body">
                <div className="feat-tags">
                  <StatusPill status={f.status} />
                  <span className="feat-type">{t(`feat.type.${f.type}`)}</span>
                  {f.lastCall && !live && f.status.days <= 1 && <span className="feat-type feat-last">{t("feat.lastCall")}</span>}
                </div>
                <h3 id={`feat-${f.id}`}>{f.name}</h3>
                <p className="feat-headline">{tx.headline}</p>
                <p className="feat-about">{tx.about}</p>
                {tx.highlights && (
                  <div className="feat-highlights">
                    <span>{t("feat.highlights")}</span>
                    <ul>{tx.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                  </div>
                )}
                <ul className="feat-facts">
                  <li><Icon name="calendar" /><span>{fmt(f.date)}</span></li>
                  <li><Icon name="clock" /><span>{f.end ? <>{clock(f.start, lang)} – {clock(f.end, lang)}</> : <>{clock(f.start, lang)} {t("feat.onwards")}</>}</span></li>
                  <li><Icon name="pin" /><span>{f.room && <>{f.room}, </>}<a href={mapsURL(place)} target="_blank" rel="noopener">{place}<Icon name="external" /></a></span></li>
                  <li><Icon name="users" /><span>{t("feat.by", { name: f.organisers })}</span></li>
                </ul>
                {tx.quote && <blockquote className="feat-quote">“{tx.quote}”</blockquote>}
                <div className="feat-actions">
                  {f.link && <a className="btn" href={f.link} target="_blank" rel="noopener">{t(f.cta === "register" ? (live ? "feat.registerLive" : "feat.register") : (live ? "feat.bookLive" : "feat.book"))}<Icon name="arrow" /></a>}
                  <a className="btn-ghost" href={featuredCalendarURL(f)} target="_blank" rel="noopener" aria-label={t("card.calendarAria", { name: f.name })}>
                    <Icon name="calendarPlus" />{t("feat.calendar")}
                  </a>
                  {f.social && <a className="btn-ghost" href={f.social.href} target="_blank" rel="noopener">{f.social.label}<Icon name="external" /></a>}
                  {f.volunteer && <a className="btn-ghost" href={f.volunteer} target="_blank" rel="noopener"><Icon name="Wellness" />{t("feat.volunteer")}</a>}
                </div>
                <p className="feat-note">{tx.note || t("feat.bookNote")}</p>
              </div>

              {f.video && (
                <figure className="feat-video">
                  <video controls playsInline preload="none" poster={f.video.poster} width={f.video.width} height={f.video.height} aria-label={t("feat.videoLabel", { name: f.name })}>
                    <source src={f.video.src} type="video/mp4" />
                  </video>
                </figure>
              )}

              {tx.info && !f.schedule && (
                <div className="feat-schedule feat-info">
                  <h4>{tx.panel}</h4>
                  <dl>
                    {tx.info.map((row) => (
                      <div key={row.label}>
                        <dt>{row.label}</dt>
                        <dd>{Array.isArray(row.value)
                          ? row.value.map((v) => <a key={v.href} href={v.href}>{v.text}</a>)
                          : row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {f.schedule && <div className="feat-schedule">
                <h4>{t("feat.schedule")}</h4>
                <ol>
                  {f.schedule.map((s, i) => {
                    const now = live && isOnNow(s, f.status.time);
                    return (
                      <li key={i} className={now ? "now" : undefined} aria-current={now ? "true" : undefined}>
                        <span className="feat-time">
                          {s.end ? <>{clock(s.start, lang)}<br />{clock(s.end, lang)}</> : <>{clock(s.start, lang)}<br />{t("feat.onwards")}</>}
                        </span>
                        <span className="feat-what">
                          {(s.slot || now || s.allDay) && (
                            <span className="feat-flags">
                              {s.slot && <span className="feat-slot">{t("feat.slot", { n: s.slot })}</span>}
                              {s.allDay && <span className="feat-slot">{t("feat.allDay")}</span>}
                              {now && <span className="feat-now"><span className="live-dot" aria-hidden="true" />{t("feat.onNow")}</span>}
                            </span>
                          )}
                          {s[lang] || s.en}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
