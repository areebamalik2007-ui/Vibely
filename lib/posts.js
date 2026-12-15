// Video data: Pixabay API → normalise → cache (memory + Redis 24h). Falls back to data/posts.js.
import { kv } from "./redis.js";
import { TOPICS, POSTS_TTL_SEC, PIXABAY_PER_TOPIC } from "./config.js";
import FALLBACK from "../data/posts.js";

let cache = null;      // { posts, byId, source, at }
let inflight = null;
const MEMORY_TTL = 10 * 60 * 1000;

function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function normalise(hit, topic, now) {
  const v = hit.videos || {};
  const pick = [v.small, v.medium, v.tiny].find((x) => x && x.url);
  if (!pick) return null;
  const thumb = pick.thumbnail || v.medium?.thumbnail || v.small?.thumbnail || v.tiny?.thumbnail || "";
  const tags = String(hit.tags || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 4);
  return {
    id: `px${hit.id}`,
    topic,
    tags,
    title: tags.length ? tags.slice(0, 3).map(cap).join(" · ") : TOPICS[topic].label,
    videoUrl: pick.url,
    thumb,
    duration: hit.duration || 0,
    likes: hit.likes || 0,
    views: hit.views || 0,
    author: hit.user || "Pixabay",
    authorImage: hit.userImageURL || "",
    pageUrl: hit.pageURL || "",
    // Pixabay doesn't expose upload dates for videos; spread them deterministically over the last 3 days.
    createdAt: now - (hash(hit.id) % (72 * 60)) * 60000,
  };
}

async function fetchTopic(key, topic) {
  const q = encodeURIComponent(TOPICS[topic].q);
  const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${q}&per_page=${PIXABAY_PER_TOPIC}&safesearch=true&order=popular`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 7000);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`Pixabay ${r.status}`);
    const data = await r.json();
    return (data.hits || []).map((h) => [h, topic]);
  } finally { clearTimeout(t); }
}

async function fetchPixabay(key) {
  const now = Date.now();
  const results = await Promise.allSettled(Object.keys(TOPICS).map((t) => fetchTopic(key, t)));
  const seen = new Set();
  const posts = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const [hit, topic] of r.value) {
      if (seen.has(hit.id)) continue;
      const p = normalise(hit, topic, now);
      if (p) { seen.add(hit.id); posts.push(p); }
    }
  }
  return posts;
}

function setCache(posts, source) {
  cache = { posts, byId: Object.fromEntries(posts.map((p) => [p.id, p])), source, at: Date.now() };
  return cache;
}

async function load() {
  try {
    const cached = await kv.get("posts:all");
    if (Array.isArray(cached) && cached.length >= 20) return setCache(cached, "pixabay-cache");
  } catch (e) { console.warn("posts cache read failed", e.message); }

  const key = process.env.PIXABAY_API_KEY;
  if (key) {
    try {
      const posts = await fetchPixabay(key);
      if (posts.length >= 20) {
        try { await kv.set("posts:all", posts, { ex: POSTS_TTL_SEC }); } catch {}
        return setCache(posts, "pixabay");
      }
    } catch (e) { console.warn("Pixabay failed, using fallback:", e.message); }
  }
  return setCache(FALLBACK, "fallback");
}

export async function getPosts() {
  if (cache && Date.now() - cache.at < MEMORY_TTL) return cache;
  if (!inflight) inflight = load().finally(() => { inflight = null; });
  return inflight;
}
