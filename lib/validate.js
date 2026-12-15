import { TOPICS, SIGNALS } from "./config.js";

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const bad = (m) => new HttpError(400, m);

export function username(v) {
  if (typeof v !== "string" || !v.trim()) throw bad("Username is required");
  const u = v.trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(u)) throw bad("Username must be 3–20 characters: letters, numbers, _ or .");
  return u;
}

export function password(v) {
  if (typeof v !== "string" || v.length < 4) throw bad("Password must be at least 4 characters");
  if (v.length > 100) throw bad("Password is too long");
  return v;
}

export function userId(v) {
  if (typeof v !== "string" || !/^[a-zA-Z0-9-]{8,64}$/.test(v)) throw new HttpError(404, "User not found");
  return v;
}

export function postId(v) {
  if (typeof v !== "string" || !v.trim() || v.length > 64) throw bad("postId is required");
  return v.trim();
}

export function action(v) {
  if (typeof v !== "string" || !(v in SIGNALS)) throw bad(`action must be one of: ${Object.keys(SIGNALS).join(", ")}`);
  return v;
}

export function topic(v) {
  const t = typeof v === "string" ? v.trim().toLowerCase().replace(/^#/, "") : "";
  if (!TOPICS[t]) throw bad(`Unknown topic. Use one of: ${Object.keys(TOPICS).join(", ")}`);
  return t;
}

export function topicList(v) {
  if (!Array.isArray(v)) throw bad("interests must be an array of topics");
  const clean = v.filter((t) => typeof t === "string").map((t) => t.trim().toLowerCase().replace(/^#/, ""));
  return {
    valid: [...new Set(clean.filter((t) => TOPICS[t]))].slice(0, 10),
    ignored: [...new Set(clean.filter((t) => t && !TOPICS[t]))],
  };
}

export function clampInt(v, lo, hi, def) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
}
