// Scoring: personal score blended with a "mix" score while the system is still learning the user.
//   personal = 5·interest + 2·recency + 1·popularity + 3·trending − 4·seen
//   mix      = 2·recency + 2·popularity + 3·trending + 2·shuffle − 4·seen
//   score    = α·personal + (1−α)·mix,   α = how well we know the user (0 → new user, 1 → after 5 actions)
import { TOPICS, WEIGHTS, COLD_WEIGHTS, HALF_LIFE_MS, RECENCY_HALF_LIFE_MS, LEARN_ACTIONS } from "./config.js";

const decay = (age, half) => Math.pow(0.5, Math.max(0, age) / half);
const r2 = (x) => Math.round(x * 100) / 100;

function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

// Each topic keeps its own timestamp, so topics fade independently (old likes lose weight vs new ones).
export function decayedInterests(user, now = Date.now()) {
  const out = {};
  for (const [t, v] of Object.entries(user?.interests || {})) {
    if (!v || typeof v.w !== "number") continue;
    out[t] = v.w * decay(now - (v.t || now), HALF_LIFE_MS);
  }
  return out;
}

// Scale to −1..1 so interest can never drown out trending/recency.
export function normaliseInterests(raw) {
  const vals = Object.values(raw);
  if (!vals.length) return {};
  const scale = Math.max(...vals.map(Math.abs)) || 1;
  const out = {};
  for (const [t, v] of Object.entries(raw)) if (Math.abs(v / scale) >= 0.005) out[t] = Math.round(Math.max(-1, Math.min(1, v / scale)) * 1000) / 1000;
  return out;
}

export function learning(user, interestsNorm) {
  const declared = Object.values(user?.interests || {}).some((v) => v && v.declared);
  const hasPositive = Object.values(interestsNorm).some((v) => v > 0);
  const progress = (user?.actions || 0) + (declared ? 3 : 0);
  const alpha = hasPositive ? Math.min(1, progress / LEARN_ACTIONS) : 0;
  const stage = alpha === 0 ? "discovery" : alpha < 1 ? "learning" : "personalised";
  return { alpha: r2(alpha), stage, progress: Math.min(progress, LEARN_ACTIONS), target: LEARN_ACTIONS };
}

export function scorePosts({ posts, user, interests, alpha, trends, now = Date.now() }) {
  const seen = new Set(user?.seen || []);
  const liked = new Set(user?.liked || []);
  const pops = posts.map((p) => Math.log1p((p.likes || 0) + (p.views || 0) / 100));
  const maxPop = Math.max(...pops, 1);
  const userSalt = user?.id || "anon";

  return posts.map((p, i) => {
    const interest = interests[p.topic] || 0;
    const recency = decay(now - (p.createdAt || now), RECENCY_HALF_LIFE_MS);
    const popularity = pops[i] / maxPop;
    const trending = trends[p.topic] || 0;
    const seenV = seen.has(p.id) || liked.has(p.id) ? 1 : 0;
    const shuffle = (hash(userSalt + p.id) % 1000) / 1000;

    const parts = {
      interest: alpha * WEIGHTS.interest * interest,
      recency: (alpha * WEIGHTS.recency + (1 - alpha) * COLD_WEIGHTS.recency) * recency,
      popularity: (alpha * WEIGHTS.popularity + (1 - alpha) * COLD_WEIGHTS.popularity) * popularity,
      trending: (alpha * WEIGHTS.trending + (1 - alpha) * COLD_WEIGHTS.trending) * trending,
      mix: (1 - alpha) * COLD_WEIGHTS.mix * shuffle,
      seen: -WEIGHTS.seen * seenV,
    };
    const score = Object.values(parts).reduce((a, b) => a + b, 0);
    return {
      post: p, score,
      signals: { interest, recency, popularity, trending, seen: seenV },
      parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, r2(v)])),
    };
  });
}

export function explain(item, { user, interests, alpha, now = Date.now() }) {
  const p = item.post, s = item.signals, t = TOPICS[p.topic]?.label || p.topic;
  const tag = `#${p.topic}`;
  const reasons = [];

  if (item.explore) reasons.push(`✦ Something new: you haven't explored ${tag} yet`);
  else if (alpha === 0) {
    if (s.trending >= 0.5) reasons.push(`🔥 Trending right now in ${tag}`);
    else reasons.push(`🧊 New here? A mixed feed. Like what you enjoy and we'll learn`);
  } else if (s.interest > 0.15 && item.parts.interest >= Math.max(item.parts.trending, item.parts.recency, item.parts.popularity)) {
    const cutoff = now - 60 * 60000;
    const n = (user?.activity || []).filter((a) => a.topic === p.topic && a.action === "like" && a.ts >= cutoff).length;
    if (n) reasons.push(`♥ Because you liked ${n} ${t} video${n > 1 ? "s" : ""} recently`);
    else if (user?.interests?.[p.topic]?.declared) reasons.push(`★ Because you picked ${tag}`);
    else reasons.push(`Matches your taste for ${tag}`);
  } else if (s.trending >= 0.5) reasons.push(`🔥 Trending right now in ${tag}`);
  else if (s.recency >= 0.8) reasons.push(`⚡ Fresh upload in ${tag}`);
  else reasons.push(`👀 Popular with the community`);

  const chips = [];
  if (s.trending >= 0.5 && !reasons[0].includes("Trending")) chips.push("🔥 Trending");
  if (s.recency >= 0.8 && !reasons[0].includes("Fresh")) chips.push("⚡ Fresh");
  if (s.interest < -0.1) chips.push("Ranked lower: you skipped similar");
  if (s.seen) chips.push("Seen before");

  // compact tags from the plan, e.g. ["food +4.2", "trending +2.1"]
  const reasonTags = Object.entries(item.parts)
    .filter(([, v]) => Math.abs(v) >= 0.1)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 3)
    .map(([k, v]) => `${k === "interest" ? p.topic : k} ${v > 0 ? "+" : ""}${v.toFixed(1)}`);

  return { reason: reasons[0], chips, reasonTags };
}
