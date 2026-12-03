// Supabase Edge Function "admin-users": lets the site owner create username/password admin
// accounts and reset their passwords. Runs on Supabase's servers, where the secret
// service-role key is available; it never reaches the website.
//
// Usernames become emails like "rahul@blrpulse.admin". Nothing is ever emailed there.
import { createClient } from "npm:@supabase/supabase-js@2";

const DOMAIN = "blrpulse.admin";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Only the site owner may use this (see supabase/owner.sql).
  const asCaller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: isOwner, error: ownerErr } = await asCaller.rpc("is_owner");
  if (ownerErr || !isOwner) return json({ error: "Only the site owner can do this." }, 403);

  let body: { action?: string; username?: string; password?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad request." }, 400); }
  const username = String(body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) return json({ error: "Usernames are 3 to 30 letters, numbers, dots, dashes or underscores." }, 400);
  if (password.length < 10) return json({ error: "Passwords need at least 10 characters." }, 400);
  const email = username + "@" + DOMAIN;
  const sb = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  if (body.action === "create") {
    const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { username } });
    if (error) return json({ error: /already|registered|exists/i.test(error.message) ? "That username is taken." : error.message }, 400);
    const { error: e2 } = await sb.from("admins").insert({ user_id: data.user.id });
    if (e2) return json({ error: e2.message }, 500);
    return json({ ok: true, username });
  }

  if (body.action === "reset") {
    // Find the account (there are only a handful of admins).
    const { data: list, error } = await sb.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) return json({ error: error.message }, 500);
    const user = list.users.find((u) => u.email?.toLowerCase() === email);
    if (!user) return json({ error: "No admin with that username." }, 404);
    const { error: e2 } = await sb.auth.admin.updateUserById(user.id, { password });
    if (e2) return json({ error: e2.message }, 400);
    return json({ ok: true, username });
  }

  return json({ error: "Unknown action." }, 400);
});
