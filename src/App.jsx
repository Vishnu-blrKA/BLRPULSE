import { useEffect, useMemo, useState } from "react";
import { useLang } from "./lib/i18n";
import "./styles.css";
import { useListings, upcomingOf } from "./lib/listings";
import { internOpen } from "./lib/dates";
import { uniq, goTo, BRANCHES } from "./lib/ui";
import { INITIAL, filterAll, searchTarget, suggestions } from "./lib/filters";
import { Header, Hero, Why, Browse } from "./components/Top";
import { Events, Internships, Talks, Wellness, Trusted } from "./components/Sections";
import { SubmitForm, Footer, Badge } from "./components/Bottom";
import NotifyPrompt from "./components/NotifyPrompt";
import Featured from "./components/Featured";
import { useFeatured } from "./lib/featured";
import { useArrowNav } from "./lib/arrowNav";
import { useUpvotes, organiserTotals, UpvoteContext, organiserKey } from "./lib/upvotes";
import { useVerified, VerifiedContext } from "./lib/verified";

export default function App() {
  const { t } = useLang();
  const data = useListings();
  const [s, setS] = useState(INITIAL);
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const verified = useVerified();
  const lists = useMemo(() => filterAll(data, s, verified), [data, s, verified]);
  const votes = useUpvotes();
  const featured = useFeatured();
  useArrowNav();
  // Trusted picks: upcoming events, talks and wellness from verified organisers or host companies, soonest first.
  const trusted = useMemo(() => {
    if (!verified.size) return [];
    const ok = (e) => verified.has(organiserKey(e.organiser)) || (e.company && verified.has(organiserKey(e.company)));
    return [...upcomingOf(data.events), ...upcomingOf(data.talks), ...upcomingOf(data.wellness)]
      .filter(ok)
      .sort((x, y) => x.startDate.localeCompare(y.startDate));
  }, [data, verified]);
  const upvotes = useMemo(() => ({ ...votes, byOrganiser: organiserTotals(data, votes.totals) }), [votes, data]);

  // Listings arrive after the page opens, so jump to a #section link once they're in.
  useEffect(() => {
    if (!data.loading && location.hash.length > 1) goTo(decodeURIComponent(location.hash.slice(1)));
  }, [data.loading]);

  // Numbers and options that depend only on the data.
  const derived = useMemo(() => {
    const upcoming = upcomingOf(data.events);
    const openInterns = data.internships.filter(internOpen);
    const counts = {
      Internship: openInterns.length,
      Wellness: upcomingOf(data.wellness).length,
      TEDx: upcomingOf(data.talks).length,
      Medical: upcoming.filter((e) => (e.branches || []).includes("Medical")).length,
    };
    for (const e of upcoming) if (!(e.type in counts)) counts[e.type] = upcoming.filter((x) => x.type === e.type).length;
    const fieldCounts = Object.fromEntries(BRANCHES.map((b) => [b, upcoming.filter((e) => (e.branches || []).includes(b)).length]));

    // Popular searches: most-used tags and skills across upcoming events and open internships.
    const tally = {};
    upcoming.forEach((e) => (e.tags || []).forEach((t) => (tally[t] = (tally[t] || 0) + 1)));
    openInterns.forEach((i) => (i.skills || []).forEach((t) => (tally[t] = (tally[t] || 0) + 1)));
    const popular = ["this weekend", "free", "internship", ...Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([t]) => t)]
      .filter((t, i, a) => a.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i)
      .slice(0, 7);

    const stats = [
      [upcoming.filter((e) => e.type === "Hackathon").length, "stats.hackathons"],
      [upcoming.filter((e) => e.type === "Tech Fest").length, "stats.techfests"],
      [upcoming.length, "stats.upcoming"],
      [openInterns.length, "stats.interns"],
    ];
    return {
      counts, fieldCounts, popular, stats,
      types: uniq(data.events.map((e) => e.type)),
      areas: uniq(data.events.map((e) => e.area)),
      fields: uniq(data.internships.map((i) => i.field)),
      modes: uniq(data.internships.map((i) => i.mode)),
      wtypes: uniq(data.wellness.map((e) => e.type)),
    };
  }, [data]);

  // Scroll to the first section with results for a search (computed with the new query).
  const jumpFor = (q) => goTo(searchTarget(filterAll(data, { ...s, q }, verified)));

  // What the search box shows under itself: suggestions, counts, and what it understood.
  const results = useMemo(() => ({
    suggestions: suggestions(lists, s.q),
    counts: { events: lists.events.length, internships: lists.internships.length, talks: lists.talks.length, wellness: lists.wellness.length },
    labels: lists.query.labels,
    fixed: lists.fixed,
  }), [lists, s.q]);

  // Picking a suggestion scrolls to its card and highlights it for a moment.
  function onPick(r) {
    const el = document.getElementById(`l-${r.item.id}`);
    if (!el) return jumpFor(s.q);
    el.scrollIntoView({ block: "center" });
    el.classList.remove("flash");
    void el.offsetWidth; // restart the highlight animation
    el.classList.add("flash");
    el.querySelector("a.btn")?.focus({ preventScroll: true });
  }

  function onTile(c) {
    if (c === "Internship") return goTo("internships");
    if (c === "Wellness") return goTo("wellness");
    if (c === "TEDx") return goTo("talks");
    // Medical is a field, not an event type: the tile filters events by the Medical field.
    if (c === "Medical") set({ branch: s.branch === "Medical" ? "" : "Medical" });
    else set({ type: s.type === c ? "" : c });
    goTo("events");
  }

  return (
    <UpvoteContext.Provider value={upvotes}>
    <VerifiedContext.Provider value={verified}>
      <Header showTrusted={trusted.length > 0} featured={featured} />
      <Hero q={s.q} onSearch={(q) => set({ q })} onSubmitSearch={(q = s.q) => jumpFor(q)} onPick={onPick} results={results} popular={derived.popular} stats={derived.stats} />
      <Featured list={featured} />
      <Why />
      <Browse counts={derived.counts} fieldCounts={derived.fieldCounts} state={s} onTile={onTile}
        onField={(b) => { set({ branch: s.branch === b ? "" : b }); goTo("events"); }} />
      <Trusted list={trusted} />
      {data.error && <p className="wrap load-error" role="alert">{t("load.error")}</p>}
      <Events list={lists.events} s={s} set={set} types={derived.types} areas={derived.areas} branches={BRANCHES} loading={data.loading} />
      <Internships list={lists.internships} s={s} set={set} fields={derived.fields} modes={derived.modes} loading={data.loading} />
      <Talks list={lists.talks} s={s} set={set} loading={data.loading} />
      <Wellness list={lists.wellness} s={s} set={set} wtypes={derived.wtypes} loading={data.loading} />
      <SubmitForm />
      <Footer />
      <Badge />
      <NotifyPrompt />
    </VerifiedContext.Provider>
    </UpvoteContext.Provider>
  );
}
