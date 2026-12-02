// Header, hero (search + stats), "Why" quotes and the Browse tiles.
import { useEffect, useRef, useState } from "react";
import { useLang, Html } from "../lib/i18n";
import { Icon, Tedx, goTo, BRANCHES } from "../lib/ui";

export function Header() {
  const { t, lang, setLang } = useLang();
  const nav = [["why", "nav.why"], ["browse", "nav.browse"], ["events", "nav.events"], ["internships", "nav.internships"], ["talks", "nav.tedx"], ["wellness", "nav.wellness"]];
  return (
    <header className="site-header">
      <a href="#" className="logo hbox" aria-label={t("logo.aria")}>
        <span className="wordmark" aria-hidden="true"><span className="wm-blr">BLR</span><span className="wm-pulse">PULSE</span></span>
      </a>
      <nav className="main-nav hbox" aria-label={t("nav.aria")}>
        {nav.map(([id, k]) => <a key={id} href={`#${id}`}>{t(k)}</a>)}
      </nav>
      <div className="header-right">
        <button type="button" className="hbox lang-toggle" lang={lang === "kn" ? "en" : "kn"} aria-label={t("lang.aria")}
          onClick={() => setLang(lang === "kn" ? "en" : "kn")}>{t("lang.toggle")}</button>
        <a href="#submit" className="hbox contact"><span className="dot" aria-hidden="true" /><span>{t("nav.list")}</span></a>
      </div>
    </header>
  );
}

export function Hero({ q, onSearch, onSubmitSearch, popular, stats }) {
  const { t } = useLang();
  return (
    <section className="hero light">
      <div className="wrap hero-inner">
        <Html as="p" className="kicker" k="hero.kicker" />
        <Html as="h1" k="hero.h1" />
        <form className="search-box" role="search" onSubmit={(e) => { e.preventDefault(); onSubmitSearch(); }}>
          <Icon name="search" />
          <label htmlFor="search" className="sr-only">{t("search.label")}</label>
          <input type="search" id="search" placeholder={t("search.ph")} autoComplete="off" value={q} onChange={(e) => onSearch(e.target.value)} />
          <button className="search-go" type="submit">{t("search.go")}</button>
        </form>
        <div className="popular">
          <span>{t("popular")}</span>
          {popular.map((p) => <button key={p} className="chip" type="button" onClick={() => { onSearch(p); onSubmitSearch(p); }}>{p}</button>)}
        </div>
        <a className="discover" href="#why"><span>{t("discover")}</span><span className="arrow-box" aria-hidden="true"><Icon name="down" /></span></a>
      </div>
      <div className="stats">
        {stats.map(([n, k]) => <div className="stat" key={k}><b>{n}</b><span>{t(k)}</span></div>)}
      </div>
    </section>
  );
}

export function Why() {
  const { t } = useLang();
  const quotes = t("quotes");
  const [qi, setQi] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const reduce = useRef(typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (paused || reduce.current) return;
    const id = setInterval(() => { setQi((i) => (i + 1) % quotes.length); setFadeKey((k) => k + 1); }, 7000);
    return () => clearInterval(id);
  }, [paused, quotes.length]);

  return (
    <section className="section dark" id="why">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t("why.kicker")}</p>
          <Html as="h2" k="why.h2" />
        </div>
        <div className="why-grid">
          <div className="stack">
            <figure className="frame">
              <img src="/assets/vidhana-soudha.jpg" alt={t("why.alt")} loading="lazy" />
              <figcaption>{t("why.caption")}</figcaption>
            </figure>
          </div>
          <figure className="quote" aria-roledescription="carousel" aria-label={t("quote.aria")}
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
            <blockquote key={fadeKey} className="in" aria-live="polite">{quotes[qi % quotes.length]}</blockquote>
            <div className="quote-dots" role="group" aria-label={t("quote.dots")}>
              {quotes.map((_, i) => (
                <button key={i} type="button" className="qdot" aria-current={String(i === qi)}
                  aria-label={t("quote.show", { i: i + 1, n: quotes.length })}
                  onClick={() => { setQi(i); setFadeKey((k) => k + 1); }} />
              ))}
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

const CATS = ["Hackathon", "Tech Fest", "Internship", "Meetup", "Workshop", "Conference", "Expo", "TEDx", "Wellness", "Medical"];

export function Browse({ counts, fieldCounts, state, onTile, onField }) {
  const { t, tv } = useLang();
  return (
    <section className="section light" id="browse">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">{t("browse.kicker")}</p>
          <Html as="h2" k="browse.h2" />
        </div>
        <div className="categories">
          {CATS.map((c) => {
            const pressed = c === "Medical" ? state.branch === "Medical" : state.type === c;
            const count = t(c === "Internship" ? "cat.open" : "cat.upcoming", { n: counts[c] || 0 });
            return (
              <button key={c} className="cat" type="button" data-type={c} aria-pressed={pressed} onClick={() => onTile(c)}>
                {c === "TEDx"
                  ? <img className="cat-logo" src="/assets/tedx-logo.png" alt="" width="200" height="116" />
                  : <span className="cat-icon"><Icon name={c} /></span>}
                <span><b><Tedx>{t(`cat.${c}`)}</Tedx></b><span>{count} · {t(`blurb.${c}`)}</span></span>
              </button>
            );
          })}
        </div>
        <div className="branch-block">
          <p className="kicker">{t("fields.kicker")}</p>
          <div className="branch-chips" role="group" aria-label={t("fields.aria")}>
            {BRANCHES.map((b) => (
              <button key={b} className="branch-chip" type="button" aria-pressed={state.branch === b} onClick={() => onField(b)}>
                {tv("field", b)}<span>{fieldCounts[b] || 0}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export { goTo };
