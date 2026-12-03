// Upvotes on past events, added up per organiser.
// Visitors don't sign up: the first upvote quietly signs them in as an anonymous guest
// (one guest per browser), which is what makes "one upvote per event" possible.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";

// Organisers are written slightly differently across listings; compare a simplified form.
export const organiserKey = (name) => String(name || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

export function useUpvotes() {
  const [totals, setTotals] = useState({}); // listing id → upvotes
  const [mine, setMine] = useState(() => new Set()); // listing ids this browser upvoted
  const [busy, setBusy] = useState(() => new Set());
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    (async () => {
      const { data } = await supabase.rpc("upvote_totals");
      if (alive && data) setTotals(Object.fromEntries(data.map((r) => [r.listing_id, Number(r.votes)])));
      // Only look up "my upvotes" if this browser already has a session; never create one just for visiting.
      const { data: s } = await supabase.auth.getSession();
      if (!alive || !s.session) return;
      const { data: rows } = await supabase.from("upvotes").select("listing_id");
      if (alive && rows) setMine(new Set(rows.map((r) => r.listing_id)));
    })();
    return () => { alive = false; };
  }, []);

  const toggle = useCallback(async (id) => {
    if (!supabase || busy.has(id)) return;
    setError(null);
    const had = mine.has(id);
    const flip = (on) => {
      setMine((m) => { const n = new Set(m); on ? n.add(id) : n.delete(id); return n; });
      setTotals((t) => ({ ...t, [id]: Math.max(0, (t[id] || 0) + (on ? 1 : -1)) }));
    };
    setBusy((b) => new Set(b).add(id));
    flip(!had); // show it straight away; undo if the database says no
    try {
      let { data: s } = await supabase.auth.getSession();
      if (!s.session) {
        const { error: e } = await supabase.auth.signInAnonymously();
        if (e) throw e;
        ({ data: s } = await supabase.auth.getSession());
      }
      const { error: e } = had
        ? await supabase.from("upvotes").delete().eq("listing_id", id).eq("user_id", s.session.user.id)
        : await supabase.from("upvotes").insert({ listing_id: id });
      if (e && !/duplicate key/i.test(e.message)) throw e;
    } catch (e) {
      console.error(e);
      flip(had);
      setError(id);
    } finally {
      setBusy((b) => { const n = new Set(b); n.delete(id); return n; });
    }
  }, [mine, busy]);

  return { totals, mine, busy, error, toggle };
}

// Upvotes per organiser: the sum over all their listings.
export function organiserTotals(lists, totals) {
  const out = {};
  for (const e of [...lists.events, ...lists.talks, ...lists.wellness]) {
    const n = totals[e.id];
    if (!n) continue;
    const k = organiserKey(e.organiser);
    out[k] = (out[k] || 0) + n;
  }
  return out;
}

// Shared with every card: { totals, mine, busy, error, toggle, byOrganiser }.
export const UpvoteContext = createContext(null);
export const useUpvoteContext = () => useContext(UpvoteContext);
