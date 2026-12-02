import { createClient } from "@supabase/supabase-js";

// Both values are public by design: the anon key can only do what the
// row level security rules in supabase/schema.sql allow.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseReady = Boolean(url && anonKey && !url.includes("YOUR-PROJECT"));
export const supabase = supabaseReady ? createClient(url, anonKey) : null;
