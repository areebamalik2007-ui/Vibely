async function request(path, { method = "GET", body } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(path, {
      method,
      signal: ctrl.signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Server is taking too long. Please try again.");
    throw e;
  } finally {
    clearTimeout(t);
  }
}

export const api = {
  register: (username, password) => request("/api/auth/register", { method: "POST", body: { username, password } }),
  login: (username, password) => request("/api/auth/login", { method: "POST", body: { username, password } }),
  profile: (id) => request(`/api/user/${encodeURIComponent(id)}`),
  setInterests: (id, interests) => request(`/api/user/${encodeURIComponent(id)}`, { method: "PUT", body: { interests } }),
  reset: (id) => request(`/api/user/${encodeURIComponent(id)}`, { method: "DELETE" }),
  feed: (id, { limit = 10, exclude = [] } = {}) =>
    request(`/api/feed/${encodeURIComponent(id)}?limit=${limit}${exclude.length ? `&exclude=${exclude.slice(-150).join(",")}` : ""}`),
  interact: (userId, postId, action) => request("/api/interact", { method: "POST", body: { userId, postId, action } }),
  trending: () => request("/api/trending"),
  boost: (topic, minutes) => request("/api/trending", { method: "POST", body: { topic, minutes } }),
  clearTrends: () => request("/api/trending", { method: "DELETE" }),
};

export const TOPICS = {
  tech: { label: "Tech", emoji: "💻" },
  sports: { label: "Sports", emoji: "⚽" },
  food: { label: "Food", emoji: "🍜" },
  travel: { label: "Travel", emoji: "✈️" },
  music: { label: "Music", emoji: "🎵" },
  nature: { label: "Nature", emoji: "🌿" },
  animals: { label: "Animals", emoji: "🐾" },
  fitness: { label: "Fitness", emoji: "💪" },
  city: { label: "City", emoji: "🌆" },
  art: { label: "Art", emoji: "🎨" },
};

export function hue(s = "") { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }
export const topicColor = (t) => `hsl(${hue(t)}, 85%, 68%)`;
export const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n || 0));
export function ago(ts) {
  const m = (Date.now() - ts) / 60000;
  if (m < 1) return "just now";
  if (m < 60) return `${Math.round(m)}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}
