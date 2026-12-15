// Redis keys:
//   account:{username}  → { userId, salt, passHash }
//   user:{userId}       → { id, username, interests:{topic:{w,t}}, seen[], liked[], activity[], actions, createdAt, updatedAt }
//   trending            → { topic: expiresAtMs }            (manual boosts)
//   trend:{bucket}      → hash topic → like mass             (live trending, 10-min buckets, TTL 1h)
//   posts:all           → normalised posts (TTL 24h)
import { kv } from "./redis.js";
import { TREND_BUCKET_MS, TREND_MIN_MASS } from "./config.js";
import { HttpError } from "./validate.js";

export const getAccount = (username) => kv.get(`account:${username}`);

export async function createAccount(username, data) {
  const r = await kv.set(`account:${username}`, data, { nx: true });
  return r === "OK";
}

export function newUser(id, username) {
  const now = Date.now();
  return { id, username, interests: {}, seen: [], liked: [], activity: [], actions: 0, createdAt: now, updatedAt: now };
}

export const getUser = (id) => kv.get(`user:${id}`);

export async function requireUser(id) {
  const u = await getUser(id);
  if (!u) throw new HttpError(404, "User not found");
  u.interests ||= {}; u.seen ||= []; u.liked ||= []; u.activity ||= []; u.actions ||= 0;
  return u;
}

export async function saveUser(u) {
  u.updatedAt = Date.now();
  await kv.set(`user:${u.id}`, u);
  return u;
}

// ---------- trending ----------
export async function getBoosts() {
  const b = (await kv.get("trending")) || {};
  const now = Date.now();
  const active = Object.fromEntries(Object.entries(b).filter(([, exp]) => Number(exp) > now));
  return active;
}

export async function setBoost(topic, minutes) {
  const b = await getBoosts();
  if (minutes > 0) b[topic] = Date.now() + minutes * 60000; else delete b[topic];
  await kv.set("trending", b);
  return b;
}

export async function clearBoosts() { await kv.set("trending", {}); }

export async function bumpTrend(topic, amount) {
  const key = `trend:${Math.floor(Date.now() / TREND_BUCKET_MS)}`;
  await kv.hincrbyfloat(key, topic, amount);
  await kv.expire(key, 3600);
}

// Live trends from real likes across ALL users (last ~30 min, newer buckets weigh more) + manual boosts.
export async function getTrends() {
  const b = Math.floor(Date.now() / TREND_BUCKET_MS);
  const weights = [1, 0.6, 0.3];
  const hashes = await Promise.all(weights.map((_, i) => kv.hgetall(`trend:${b - i}`)));
  const live = {};
  hashes.forEach((h, i) => {
    for (const [t, v] of Object.entries(h || {})) live[t] = (live[t] || 0) + Number(v) * weights[i];
  });
  const max = Math.max(TREND_MIN_MASS, ...Object.values(live));
  const liveNorm = {};
  for (const [t, v] of Object.entries(live)) if (v > 0) liveNorm[t] = Math.round((v / max) * 1000) / 1000;
  const boosts = await getBoosts();
  const combined = { ...liveNorm };
  for (const t of Object.keys(boosts)) combined[t] = 1;
  return { combined, live: liveNorm, boosts };
}
