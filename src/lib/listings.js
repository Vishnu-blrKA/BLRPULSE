import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { parse, isPast } from "./dates";

const byStart = (a, b) => parse(a.startDate) - parse(b.startDate);
const byDeadline = (a, b) => parse(a.applyDeadline || "2999-01-01") - parse(b.applyDeadline || "2999-01-01");

// Group rows from the `listings` table into the four sections, sorted like the old site.
function group(rows) {
  const out = { events: [], internships: [], wellness: [], talks: [] };
  const keyFor = { event: "events", internship: "internships", wellness: "wellness", talk: "talks" };
  for (const r of rows) {
    const k = keyFor[r.kind];
    if (k) out[k].push({ ...r.data, id: r.id });
  }
  out.events.sort(byStart);
  out.wellness.sort(byStart);
  out.talks.sort(byStart);
  out.internships.sort(byDeadline);
  return out;
}

// Loads every published listing once. Without Supabase settings, the local
// development server falls back to a copy of the old data so the page still works.
export function useListings() {
  const [state, setState] = useState({ loading: true, error: null, events: [], internships: [], wellness: [], talks: [] });

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase) {
        if (import.meta.env.DEV) {
          const rows = (await import("../dev/fallback.json")).default;
          if (alive) setState({ loading: false, error: null, devFallback: true, ...group(rows) });
        } else if (alive) {
          setState((s) => ({ ...s, loading: false, error: "not-configured" }));
        }
        return;
      }
      const { data, error } = await supabase.from("listings").select("id, kind, data").eq("status", "published");
      if (!alive) return;
      if (error) setState((s) => ({ ...s, loading: false, error: error.message }));
      else setState({ loading: false, error: null, ...group(data) });
    }
    load();
    return () => { alive = false; };
  }, []);

  return state;
}

export const upcomingOf = (list) => list.filter((e) => !isPast(e));
