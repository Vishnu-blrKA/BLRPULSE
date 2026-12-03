// Organisers and companies an admin has verified (green tick on the site).
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { organiserKey } from "./upvotes";

export function useVerified() {
  const [keys, setKeys] = useState(() => new Set());
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.from("verified_organisers").select("key").then(({ data }) => {
      if (alive && data) setKeys(new Set(data.map((r) => r.key)));
    });
    return () => { alive = false; };
  }, []);
  return keys;
}

export const VerifiedContext = createContext(new Set());
export const useIsVerified = (name) => {
  const keys = useContext(VerifiedContext);
  return Boolean(name) && keys.has(organiserKey(name));
};
