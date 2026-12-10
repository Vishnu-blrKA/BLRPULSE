// Header, hero (search + stats), "Why" quotes and the Browse tiles.
import { useEffect, useRef, useState } from "react";
import { useLang, Html } from "../lib/i18n";
import { Icon, Tedx, goTo, BRANCHES } from "../lib/ui";

export function Header({ showTrusted, featured = [] }) {
  const { t, lang, setLang } = useLang();
  const live = featured.some((f) => f.status.phase === "live");
  const nav = [...(featured.length ? [["featured", live ? "nav.live" : "nav.featured"]] : []), ["why", "nav.why"], ["browse", "nav.browse"], ...(showTrusted ? [["trusted", "nav.trusted"]] : []), ["events", "nav.events"], ["internships", "nav.internships"], ["talks", "nav.tedx"], ["wellness", "nav.wellness"]];
  return (
    <header className="site-header">
      <a href="#" className="logo hbox" aria-label={t("logo.aria")}>
        <span className="wordmark" aria-hidden="true"><span className="wm-blr">BLR</span><span className="wm-pulse">PULSE</span></span>
      </a>
      <nav className="main-nav hbox" aria-label={t("nav.aria")}>
        {nav.map(([id, k]) => <a key={id} href={`#${id}`} className={k === "nav.live" ? "nav-live" : undefined}>{k === "nav.live" && <span className="live-dot" aria-hidden="true" />}{t(k)}</a>)}
      </nav>
      <div className="header-right">
        <button type="button" className="hbox lang-toggle" lang={lang === "kn" ? "en" : "kn"} aria-label={t("lang.aria")}
          onClick={() => setLang(lang === "kn" ? "en" : "kn")}>{t("lang.toggle")}</button>
        <a href="#submit" className="hbox contact"><span className="dot" aria-hidden="true" /><span>{t("nav.list")}</span></a>
      </div>
    </header>
  );
}

// Search box with live suggestions (a combobox: ↑/↓ to move, Enter to open, Esc to close).
function SearchBox({ q, onSearch, onSubmitSearch, onPick, results }) {
  const { t, tv, fmt } = useLang();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef(null);
  const sugg = results.suggestions;
  const showList = open && q.trim().length > 0;

  // Press "/" anywhere on the page to jump to the search box.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => setActive(-1), [q]);

  const pick = (r) => { setOpen(false); onPick(r); };
  function onKeyDown(e) {
    if (e.key === "ArrowDown" && sugg.length) { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % sugg.length); }
    else if (e.key === "ArrowUp" && sugg.length) { e.preventDefault(); setActive((a) => (a <= 0 ? sugg.length - 1 : a - 1)); }
    else if (e.key === "Escape") { if (showList) { e.preventDefault(); setOpen(false); } else if (q) onSearch(""); }
    else if (e.key === "Enter" && showList && active >= 0) { e.preventDefault(); pick(sugg[active]); }
  }

  const c = results.counts;
  const parts = [
    c.events && t(c.events === 1 ? "sum.event" : "sum.events", { n: c.events }),
    c.internships && t(c.internships === 1 ? "sum.intern" : "sum.interns", { n: c.internships }),
    c.talks && t("sum.talks", { n: c.talks }),
    c.wellness && t("sum.well", { n: c.wellness }),
  ].filter(Boolean);
  const kindLabel = (r) => (r.kind === "internship" ? t("kind.internship") : r.kind === "talk" ? "TEDx" : tv("type", r.item.type));
  const metaOf = (r) => r.kind === "internship"
    ? [r.item.company, r.item.applyDeadline && t("sugg.by", { date: fmt(r.item.applyDeadline) })].filter(Boolean).join(" · ")
    : [fmt(r.item.startDate), r.item.area].filter(Boolean).join(" · ");

  return (
    <div className="search-wrap">
      <form className="search-box" role="search" onSubmit={(e) => { e.preventDefault(); setOpen(false); onSubmitSearch(); }}>
        <Icon name="search" />
        <label htmlFor="search" className="sr-only">{t("search.label")}</label>
        <input ref={input} type="search" id="search" placeholder={t("search.ph")} autoComplete="off" value={q}
          role="combobox" aria-autocomplete="list" aria-expanded={showList} aria-controls="search-list"
          aria-activedescendant={showList && active >= 0 ? `sugg-${active}` : undefined}
          onChange={(e) => { onSearch(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={onKeyDown} />
        {q && <button type="button" className="search-clear" aria-label={t("search.clear")} onClick={() => { onSearch(""); input.current?.focus(); }}><Icon name="x" /></button>}
        <kbd className="search-kbd" aria-hidden="true">/</kbd>
        <button className="search-go" type="submit">{t("search.go")}</button>
      </form>

      {showList && (
        <div className="search-panel">
          {(results.labels.length > 0 || results.fixed.length > 0) && (
            <p className="search-understood">
              {results.labels.length > 0 && <>{t("search.understood")} {results.labels.map((l) => <span className="tag" key={l}>{t(`lbl.${l}`) === `lbl.${l}` ? l : t(`lbl.${l}`)}</span>)}</>}
              {results.fixed.map(([from, to]) => <span key={from} className="search-fixed">{t("search.fixed", { from, to })}</span>)}
            </p>
          )}
          {sugg.length > 0 ? (
            <ul className="search-list" id="search-list" role="listbox" aria-label={t("search.label")}>
              {sugg.map((r, i) => (
                <li key={r.item.id || i} id={`sugg-${i}`} role="option" aria-selected={i === active}
                  className={i === active ? "active" : ""} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(r)}>
                  <span className="sugg-kind"><Tedx>{kindLabel(r)}</Tedx></span>
                  <span className="sugg-main"><b><Tedx>{r.item.name || r.item.role}</Tedx></b><span>{metaOf(r)}</span></span>
                  <Icon name="arrow" />
                </li>
              ))}
            </ul>
          ) : <p className="search-none">{t("search.none")}</p>}
          {parts.length > 0 && (
            <button type="button" className="search-all" onMouseDown={(e) => e.preventDefault()} onClick={() => { setOpen(false); onSubmitSearch(); }}>
              <span>{parts.join(" · ")}</span><span>{t("search.seeAll")} <Icon name="down" /></span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Hero({ q, onSearch, onSubmitSearch, onPick, results, popular, stats }) {
  const { t } = useLang();
  return (
    <section className="hero light">
      <div className="wrap hero-inner">
        <Html as="p" className="kicker" k="hero.kicker" />
        <Html as="h1" k="hero.h1" />
        <SearchBox q={q} onSearch={onSearch} onSubmitSearch={onSubmitSearch} onPick={onPick} results={results} />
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
