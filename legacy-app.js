// Renders events (events.js) and internships (internships.js) with search, categories, filters and tabs.
(function () {
  const $ = (id) => document.getElementById(id);

  // ─── Language (English / Kannada) ─────────────────────────
  // All site text lives in i18n.js. t("key", {n: 3}) returns it in the current language,
  // falling back to English. tv("type", "Meetup") translates a data value (type, field, mode).
  const DICT = window.I18N || { en: {} };
  let lang = "en";
  try { if (localStorage.getItem("lang") === "kn") lang = "kn"; } catch (e) {}
  const t = (key, vars = {}) => {
    let v = (DICT[lang] || {})[key];
    if (v === undefined) v = DICT.en[key];
    if (v === undefined) return key;
    return typeof v === "string" ? v.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : v;
  };
  const tv = (prefix, value) => ((DICT[lang] || {})[`${prefix}.${value}`] ?? value);
  const months = () => t("months");

  // ─── Icons (Lucide, MIT) ──────────────────────────────────
  const ICONS = {
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    calendarPlus: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    external: '<path d="M7 7h10v10M7 17 17 7"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    hourglass: '<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
    grad: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4"/>',
    Hackathon: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    "Tech Fest": '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4M22 5h-4"/>',
    Conference: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    Meetup: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    Workshop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
    Internship: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    Marathon: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    Run: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    Cycling: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
    Wellness: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    "Wellness Fest": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    Yoga: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    Medical: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    TEDx: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    Expo: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  };

  // Engineering branches, in the order they are shown. Each event lists the ones it suits in `branches`.
  const BRANCHES = ["CS & IT", "Electronics", "Electrical", "Mechanical", "Civil", "Biotech", "Aerospace", "Chemical", "Medical"];
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.calendar}</svg>`;

  // ─── Helpers ──────────────────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const daysUntil = (s) => Math.round((parse(s) - today) / 86400000);
  const fmt = (s) => { const d = parse(s); return `${d.getDate()} ${months()[d.getMonth()]} ${d.getFullYear()}`; };
  const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Keep the lowercase "x" in "TEDx" inside uppercase headings
  const tedx = (s) => esc(s).replace(/TEDx/g, 'TED<span class="lc">x</span>');
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const matches = (q, fields) => !q || fields.join(" ").toLowerCase().includes(q);
  // Refill a filter dropdown, keeping its first "All …" option. label() translates each value.
  const fill = (sel, values, label = (v) => v) => {
    while (sel.options.length > 1) sel.remove(1);
    values.forEach((v) => sel.insertAdjacentHTML("beforeend", `<option value="${esc(v)}">${esc(label(v))}</option>`));
  };
  const uniq = (arr) => [...new Set(arr)].sort();
  const mapsURL = (place) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place}, Bengaluru`)}`;
  // Small embedded map for a card. Lazy-loaded, so maps only load as cards scroll into view.
  const mapTile = (e) => e.venueTBA
    ? `<div class="card-map card-map-empty">${icon("pin")}<span>${t("card.venueTBA")}</span></div>`
    : `<iframe class="card-map" title="${esc(t("card.mapOf", { name: e.venue }))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=${encodeURIComponent(`${e.venue}, ${e.area}, Bengaluru`)}&z=15&output=embed"></iframe>`;

  function deadlineHTML(deadline) {
    if (!deadline) return "";
    const n = daysUntil(deadline);
    const date = fmt(deadline);
    if (n < 0) return `<div class="deadline closed">${icon("lock")}${t("dl.closed")}</div>`;
    if (n === 0) return `<div class="deadline soon">${icon("clock")}${t("dl.today")}</div>`;
    if (n <= 7) return `<div class="deadline soon">${icon("clock")}${t(n === 1 ? "dl.left1" : "dl.left", { n, date })}</div>`;
    return `<div class="deadline open">${icon("check")}${t("dl.by", { date })}</div>`;
  }

  // ─── Data ─────────────────────────────────────────────────
  const events = (window.EVENTS || []).slice().sort((a, b) => parse(a.startDate) - parse(b.startDate));
  const endOf = (e) => e.endDate || e.startDate;
  const isPast = (e) => daysUntil(endOf(e)) < 0;
  const isOpen = (e) => !isPast(e) && (!e.applyDeadline || daysUntil(e.applyDeadline) >= 0);
  const upcoming = events.filter((e) => !isPast(e));

  const internships = (window.INTERNSHIPS || []).slice().sort(
    (a, b) => parse(a.applyDeadline || "2999-01-01") - parse(b.applyDeadline || "2999-01-01")
  );
  const iOpen = (i) => !i.applyDeadline || daysUntil(i.applyDeadline) >= 0;

  const wellness = (window.WELLNESS || []).slice().sort((a, b) => parse(a.startDate) - parse(b.startDate));
  const wUpcoming = wellness.filter((e) => !isPast(e));

  const talks = (window.TALKS || []).slice().sort((a, b) => parse(a.startDate) - parse(b.startDate));
  const tUpcoming = talks.filter((e) => !isPast(e));

  // ─── State ────────────────────────────────────────────────
  const state = { q: "", type: "", branch: "", area: "", cost: "", when: "upcoming", field: "", mode: "", pay: "", istatus: "open", wwhen: "upcoming", wtype: "", twhen: "upcoming" };

  // ─── Hero quotes ──────────────────────────────────────────
  const quotes = () => t("quotes");
  let qi = 0;
  let qTimer = null;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buildQuoteDots = () => {
    const q = quotes();
    $("quote-dots").innerHTML = q.map(
      (_, i) => `<button type="button" class="qdot" data-i="${i}" aria-label="${esc(t("quote.show", { i: i + 1, n: q.length }))}"></button>`
    ).join("");
  };
  function showQuote(i) {
    const q = quotes();
    qi = (i + q.length) % q.length;
    const el = $("quote-text");
    el.classList.remove("in");
    void el.offsetWidth; // restart fade-in
    el.textContent = q[qi];
    el.classList.add("in");
    document.querySelectorAll(".qdot").forEach((d, j) => d.setAttribute("aria-current", String(j === qi)));
  }
  const startQuotes = () => { if (!reduceMotion && !qTimer) qTimer = setInterval(() => showQuote(qi + 1), 7000); };
  const stopQuotes = () => { clearInterval(qTimer); qTimer = null; };
  $("quote-dots").addEventListener("click", (ev) => {
    const d = ev.target.closest(".qdot");
    if (d) { showQuote(Number(d.dataset.i)); stopQuotes(); startQuotes(); }
  });
  $("quote").addEventListener("mouseenter", stopQuotes);
  $("quote").addEventListener("mouseleave", startQuotes);
  $("quote").addEventListener("focusin", stopQuotes);
  $("quote").addEventListener("focusout", startQuotes);
  buildQuoteDots();
  showQuote(0);
  startQuotes();

  // ─── Static UI built from data (rebuilt when the language changes) ──
  const CATS = ["Hackathon", "Tech Fest", "Internship", "Meetup", "Workshop", "Conference", "Expo", "TEDx", "Wellness", "Medical"];
  function buildStatic() {
    fill($("type"), uniq(events.map((e) => e.type)), (v) => tv("type", v));
    fill($("branch"), BRANCHES, (v) => tv("field", v));
    fill($("area"), uniq(events.map((e) => e.area)));
    fill($("field"), uniq(internships.map((i) => i.field)), (v) => tv("field", v));
    fill($("mode"), uniq(internships.map((i) => i.mode)), (v) => tv("mode", v));
    fill($("wtype"), uniq(wellness.map((e) => e.type)), (v) => tv("type", v));

    $("stats").innerHTML = [
      [upcoming.filter((e) => e.type === "Hackathon").length, t("stats.hackathons")],
      [upcoming.filter((e) => e.type === "Tech Fest").length, t("stats.techfests")],
      [upcoming.length, t("stats.upcoming")],
      [internships.filter(iOpen).length, t("stats.interns")],
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

    $("categories").innerHTML = CATS.map((c) => {
      const n = c === "Internship" ? internships.filter(iOpen).length
        : c === "Wellness" ? wUpcoming.length
        : c === "TEDx" ? tUpcoming.length
        : c === "Medical" ? upcoming.filter((e) => (e.branches || []).includes("Medical")).length
        : upcoming.filter((e) => e.type === c).length;
      const count = t(c === "Internship" ? "cat.open" : "cat.upcoming", { n });
      return `<button class="cat" type="button" data-type="${c}" aria-pressed="false">
        ${c === "TEDx" ? '<img class="cat-logo" src="assets/tedx-logo.png" alt="" width="200" height="116" />' : `<span class="cat-icon">${icon(c)}</span>`}
        <span><b>${tedx(t(`cat.${c}`))}</b><span>${count} · ${esc(t(`blurb.${c}`))}</span></span>
      </button>`;
    }).join("");

    // Field chips: how many upcoming events suit each field
    $("branches").innerHTML = BRANCHES.map((b) => {
      const n = upcoming.filter((e) => (e.branches || []).includes(b)).length;
      return `<button class="branch-chip" type="button" data-branch="${esc(b)}" aria-pressed="false">${esc(tv("field", b))}<span>${n}</span></button>`;
    }).join("");
  }
  buildStatic();

  // Popular searches: most-used tags/skills across upcoming events + open internships
  const tagCounts = {};
  const bump = (t) => (tagCounts[t] = (tagCounts[t] || 0) + 1);
  upcoming.forEach((e) => (e.tags || []).forEach(bump));
  internships.filter(iOpen).forEach((i) => (i.skills || []).forEach(bump));
  const popular = ["internship", ...Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).map(([t]) => t)]
    .filter((t, i, a) => a.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i)
    .slice(0, 6);
  $("popular").insertAdjacentHTML("beforeend", popular.map((t) => `<button class="chip" type="button" data-q="${esc(t)}">${esc(t)}</button>`).join(""));

  // ─── Event cards ──────────────────────────────────────────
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

  function eventCard(e) {
    const s = parse(e.startDate);
    const range = e.endDate && e.endDate !== e.startDate ? `${fmt(e.startDate)} – ${fmt(e.endDate)}` : fmt(e.startDate);
    const open = isOpen(e);
    const past = isPast(e);
    return `
      <article class="card" data-type="${esc(e.type)}">
        <div class="card-top">
          <div class="pills">
            <span class="type-pill">${icon(e.type)}<span>${tedx(tv("type", e.type))}</span></span>${e.free ? `<span class="free-pill">${t("card.free")}</span>` : ""}
          </div>
          <div class="date-badge" aria-hidden="true"><span class="m">${months()[s.getMonth()]}</span><span class="d">${s.getDate()}</span></div>
        </div>
        ${e.company ? `<div class="host">${icon("building")}${t("card.hostedBy")} <b>${esc(e.company)}</b></div>` : ""}
        <h3>${tedx(e.name)}</h3>
        <p class="organiser">${esc(t("card.by", { name: e.organiser }))}</p>
        <p class="desc">${esc(e.description)}</p>
        ${(e.branches || []).length ? `<div class="branches"><span class="sr-only">${t("card.fields")} </span>${e.branches.map((b) => `<span>${esc(tv("field", b))}</span>`).join("")}</div>` : ""}
        <ul class="meta">
          <li>${icon("calendar")}<span>${range}${e.time ? ` · ${esc(e.time)}` : ""}</span></li>
          <li>${icon("pin")}<span>${e.venueTBA
            ? `${esc(e.venue)} · ${esc(e.area)}`
            : `<a href="${mapsURL(`${e.venue}, ${e.area}`)}" target="_blank" rel="noopener">${esc(e.venue)}, ${esc(e.area)}${icon("external")}</a>`}</span></li>
          <li>${icon("ticket")}<span>${e.free === true ? t("card.freeEntry") : esc(e.price || (e.free === false ? t("card.paid") : t("card.costOfficial")))}</span></li>
          ${e.prize ? `<li>${icon("trophy")}<span>${esc(e.prize)}</span></li>` : ""}
          ${e.teamSize ? `<li>${icon("users")}<span>${esc(t("card.teams", { n: e.teamSize }))}</span></li>` : ""}
          ${e.distances ? `<li>${icon("Run")}<span>${esc(e.distances)}</span></li>` : ""}
        </ul>
        ${mapTile(e)}
        ${deadlineHTML(e.applyDeadline)}
        <div class="tags">${(e.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join("")}</div>
        <div class="card-actions">
          ${open
            ? `<a class="btn" href="${esc(e.applyLink)}" target="_blank" rel="noopener">${t("card.apply")}${icon("external")}</a>`
            : `<span class="btn" aria-disabled="true">${past ? t("card.ended") : t("card.closed")}</span>`}
          ${past ? "" : `<a class="btn-ghost" href="${calendarURL(e)}" target="_blank" rel="noopener" aria-label="${esc(t("card.calendarAria", { name: e.name }))}">${icon("calendarPlus")}<span>${t("card.calendar")}</span></a>`}
        </div>
      </article>`;
  }

  // ─── Internship cards ─────────────────────────────────────
  function internCard(i) {
    const open = iOpen(i);
    const initials = i.company.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    const place = i.mode === "Remote" ? t("intern.remote") : `${esc(tv("mode", i.mode))} · <a href="${mapsURL(`${i.company} office, ${i.area}`)}" target="_blank" rel="noopener">${esc(i.area)}${icon("external")}</a>`;
    return `
      <article class="card intern" data-type="Internship">
        <div class="card-top">
          <div class="company">
            <span class="avatar" aria-hidden="true">${esc(initials)}</span>
            <span><b>${esc(i.company)}</b><span class="field">${esc(tv("field", i.field))}</span></span>
          </div>
          <span class="mode-pill mode-${slug(i.mode)}">${esc(tv("mode", i.mode))}</span>
        </div>
        <h3>${esc(i.role)}</h3>
        <p class="desc">${esc(i.description)}</p>
        <ul class="meta">
          <li>${icon("wallet")}<span class="${i.paid ? "stipend" : ""}">${esc(i.stipend || (i.paid ? t("intern.paid") : t("intern.unpaid")))}</span></li>
          <li>${icon("hourglass")}<span>${esc(i.duration)}${i.startDate ? ` · ${t("intern.starts", { date: fmt(i.startDate) })}` : ""}</span></li>
          <li>${icon("pin")}<span>${place}</span></li>
          ${i.eligibility ? `<li>${icon("grad")}<span>${esc(i.eligibility)}</span></li>` : ""}
        </ul>
        ${deadlineHTML(i.applyDeadline)}
        <div class="tags">${(i.skills || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="card-actions">
          ${open
            ? `<a class="btn" href="${esc(i.applyLink)}" target="_blank" rel="noopener">${t("intern.apply")}${icon("external")}</a>`
            : `<span class="btn" aria-disabled="true">${t("card.closed")}</span>`}
        </div>
      </article>`;
  }

  // ─── Render ───────────────────────────────────────────────
  const countText = (n, one, many) => (n === 1 ? t(one) : t(many, { n }));

  function renderEvents() {
    const q = state.q.toLowerCase();
    // "internship" as a search term targets the internships section, not events
    const eq = q === "internship" || q === "internships" ? "" : q;
    let list = events.filter((e) => {
      if (state.when === "upcoming" && isPast(e)) return false;
      if (state.when === "open" && !isOpen(e)) return false;
      if (state.when === "past" && !isPast(e)) return false;
      if (state.type && e.type !== state.type) return false;
      if (state.branch && !(e.branches || []).includes(state.branch)) return false;
      if (state.area && e.area !== state.area) return false;
      if (state.cost === "free" && !e.free) return false;
      if (state.cost === "paid" && e.free !== false) return false;
      return matches(eq, [e.name, e.organiser, e.company, e.description, e.venue, e.area, e.type, ...(e.branches || []), ...(e.tags || [])]);
    });
    if (state.when === "past") list = list.reverse();
    if (state.when === "open") list.sort((a, b) => parse(a.applyDeadline || a.startDate) - parse(b.applyDeadline || b.startDate));

    $("grid").innerHTML = list.map(eventCard).join("");
    $("count").textContent = countText(list.length, "count.event", "count.events");
    $("empty").hidden = list.length > 0;
    $("clear").hidden = !(state.q || state.type || state.branch || state.area || state.cost);
    $("empty-hint").textContent = state.q
      ? t("hint.events.q", { q: state.q })
      : state.branch
        ? t("hint.events.field", { field: tv("field", state.branch) })
        : t("hint.events");
  }

  function renderInternships() {
    const q = state.q.toLowerCase();
    const iq = q === "internship" || q === "internships" ? "" : q;
    const list = internships.filter((i) => {
      if (state.istatus === "open" && !iOpen(i)) return false;
      if (state.istatus === "closed" && iOpen(i)) return false;
      if (state.field && i.field !== state.field) return false;
      if (state.mode && i.mode !== state.mode) return false;
      if (state.pay === "paid" && !i.paid) return false;
      return matches(iq, [i.role, i.company, i.field, i.mode, i.area, i.description, i.eligibility, ...(i.skills || [])]);
    });
    $("igrid").innerHTML = list.map(internCard).join("");
    $("icount").textContent = countText(list.length, "count.intern", "count.interns");
    $("iempty").hidden = list.length > 0;
    $("iclear").hidden = !(state.q || state.field || state.mode || state.pay);
    $("iempty-hint").textContent = state.q ? t("hint.interns.q", { q: state.q }) : t("hint.interns");
  }

  function renderWellness() {
    const q = state.q.toLowerCase();
    let list = wellness.filter((e) => {
      if (state.wwhen === "upcoming" && isPast(e)) return false;
      if (state.wwhen === "past" && !isPast(e)) return false;
      if (state.wtype && e.type !== state.wtype) return false;
      return matches(q, ["wellness", e.name, e.organiser, e.description, e.venue, e.area, e.type, e.distances, ...(e.tags || [])]);
    });
    if (state.wwhen === "past") list = list.reverse();
    $("wgrid").innerHTML = list.map(eventCard).join("");
    $("wcount").textContent = countText(list.length, "count.wellOne", "count.well");
    $("wempty").hidden = list.length > 0;
    $("wclear").hidden = !(state.q || state.wtype);
    $("wempty-hint").textContent = state.q ? t("hint.well.q", { q: state.q }) : t("hint.well");
  }

  function renderTalks() {
    const q = state.q.toLowerCase();
    let list = talks.filter((e) => {
      if (state.twhen === "upcoming" && isPast(e)) return false;
      if (state.twhen === "past" && !isPast(e)) return false;
      return matches(q, ["tedx", "talks", e.name, e.organiser, e.description, e.venue, e.area, ...(e.tags || [])]);
    });
    if (state.twhen === "past") list = list.reverse();
    $("tgrid").innerHTML = list.map(eventCard).join("");
    $("tcount").textContent = countText(list.length, "count.talk", "count.talks");
    $("tempty").hidden = list.length > 0;
  }

  function render() {
    renderEvents();
    renderInternships();
    renderTalks();
    renderWellness();
    // Sync controls with state
    $("search").value !== state.q && ($("search").value = state.q);
    ["type", "branch", "area", "cost", "field", "mode", "pay", "wtype"].forEach((id) => ($(id).value = state[id]));
    document.querySelectorAll(".tab[data-wwhen]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.wwhen === state.wwhen)));
    document.querySelectorAll(".tab[data-twhen]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.twhen === state.twhen)));
    document.querySelectorAll(".branch-chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.branch === state.branch)));
    document.querySelectorAll(".cat").forEach((c) => c.setAttribute("aria-pressed", String(
      c.dataset.type === "Medical" ? state.branch === "Medical" : c.dataset.type === state.type)));
    document.querySelectorAll(".tab[data-when]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.when === state.when)));
    document.querySelectorAll(".tab[data-istatus]").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.istatus === state.istatus)));
  }

  const set = (patch) => { Object.assign(state, patch); render(); };
  const goTo = (id) => $(id).scrollIntoView({ block: "start" });
  const searchTarget = () => {
    const q = state.q.toLowerCase();
    if (q.startsWith("intern")) return "internships";
    // Jump to the first section that has results, in page order
    if ($("grid").children.length) return "events";
    if ($("igrid").children.length) return "internships";
    if ($("tgrid").children.length) return "talks";
    if ($("wgrid").children.length) return "wellness";
    return "events";
  };

  // ─── Wiring ───────────────────────────────────────────────
  $("search").addEventListener("input", (ev) => set({ q: ev.target.value.trim() }));
  $("search-form").addEventListener("submit", (ev) => { ev.preventDefault(); goTo(searchTarget()); });
  ["type", "branch", "area", "cost", "field", "mode", "pay", "wtype"].forEach((id) => $(id).addEventListener("change", (ev) => set({ [id]: ev.target.value })));
  document.querySelectorAll(".tab[data-wwhen]").forEach((b) => b.addEventListener("click", () => set({ wwhen: b.dataset.wwhen })));
  document.querySelectorAll(".tab[data-twhen]").forEach((b) => b.addEventListener("click", () => set({ twhen: b.dataset.twhen })));
  $("branches").addEventListener("click", (ev) => {
    const b = ev.target.closest(".branch-chip");
    if (!b) return;
    set({ branch: state.branch === b.dataset.branch ? "" : b.dataset.branch });
    goTo("events");
  });
  document.querySelectorAll(".tab[data-when]").forEach((b) => b.addEventListener("click", () => set({ when: b.dataset.when })));
  document.querySelectorAll(".tab[data-istatus]").forEach((b) => b.addEventListener("click", () => set({ istatus: b.dataset.istatus })));
  $("categories").addEventListener("click", (ev) => {
    const b = ev.target.closest(".cat");
    if (!b) return;
    if (b.dataset.type === "Internship") { goTo("internships"); return; }
    if (b.dataset.type === "Wellness") { goTo("wellness"); return; }
    if (b.dataset.type === "TEDx") { goTo("talks"); return; }
    // Medical is a field, not an event type: the tile filters events by the Medical field
    if (b.dataset.type === "Medical") { set({ branch: state.branch === "Medical" ? "" : "Medical" }); goTo("events"); return; }
    set({ type: state.type === b.dataset.type ? "" : b.dataset.type });
    goTo("events");
  });
  $("popular").addEventListener("click", (ev) => {
    const b = ev.target.closest(".chip");
    if (!b) return;
    set({ q: b.dataset.q });
    goTo(searchTarget());
  });
  const clearEvents = () => set({ q: "", type: "", branch: "", area: "", cost: "" });
  const clearInterns = () => set({ q: "", field: "", mode: "", pay: "" });
  $("clear").addEventListener("click", clearEvents);
  $("empty-clear").addEventListener("click", clearEvents);
  $("iclear").addEventListener("click", clearInterns);
  $("iempty-clear").addEventListener("click", clearInterns);
  const clearWellness = () => set({ q: "", wtype: "" });
  $("wclear").addEventListener("click", clearWellness);
  $("wempty-clear").addEventListener("click", clearWellness);

  // ─── Submission form ──────────────────────────────────────
  const form = $("submit-form");
  if (form) {
    const status = $("form-status");
    const syncCategory = () => {
      const cat = form.category.value;
      form.querySelectorAll("[data-hide-for]").forEach((el) => (el.hidden = el.dataset.hideFor === cat));
      form.querySelectorAll("[data-show-for]").forEach((el) => (el.hidden = el.dataset.showFor !== cat));
    };
    form.category.addEventListener("change", syncCategory);
    syncCategory();
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      status.className = "form-status";
      status.textContent = t("form.sending");
      try {
        const r = await fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const out = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(out.error || t("form.err"));
        form.reset();
        syncCategory();
        status.className = "form-status ok";
        status.textContent = t("form.ok");
      } catch (e) {
        status.className = "form-status err";
        status.textContent = e.message;
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ─── Language toggle ──────────────────────────────────────
  // Swap every tagged piece of page text, then rebuild the parts built from data.
  function applyStaticText() {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n);
      if (v.includes("<")) el.innerHTML = v; else el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => (el.alt = t(el.dataset.i18nAlt)));
    const btn = $("lang-toggle");
    btn.textContent = t("lang.toggle");
    btn.setAttribute("aria-label", t("lang.aria"));
    btn.setAttribute("lang", lang === "kn" ? "en" : "kn");
  }
  function setLang(next) {
    lang = next;
    try { localStorage.setItem("lang", lang); } catch (e) {}
    applyStaticText();
    buildStatic();
    buildQuoteDots();
    showQuote(qi);
    render();
  }
  $("lang-toggle").addEventListener("click", () => setLang(lang === "kn" ? "en" : "kn"));
  if (lang !== "en") { applyStaticText(); buildStatic(); buildQuoteDots(); showQuote(qi); }

  render();
})();
