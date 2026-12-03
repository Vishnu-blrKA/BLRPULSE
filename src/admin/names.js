// Username admins are stored with a placeholder email that is never mailed: "rahul" → "rahul@blrpulse.admin".
export const USER_DOMAIN = "blrpulse.admin";
export const toLogin = (id) => (id.includes("@") ? id.trim() : `${id.trim().toLowerCase()}@${USER_DOMAIN}`);
export const isUsername = (email = "") => email.endsWith(`@${USER_DOMAIN}`);
export const displayName = (email = "") => (isUsername(email) ? email.slice(0, -USER_DOMAIN.length - 1) : email);

// A random, easy-to-read temporary password (no look-alike characters).
export function tempPassword(n = 14) {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(n));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}
