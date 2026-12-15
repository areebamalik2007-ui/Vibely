import React, { useCallback, useEffect, useRef, useState } from "react";
import { api, TOPICS } from "../api.js";
import TopBar from "../components/TopBar.jsx";
import ReelCard from "../components/ReelCard.jsx";
import StatsPanel from "../components/StatsPanel.jsx";
import WhyPanel from "../components/WhyPanel.jsx";
import TrendingModal from "../components/TrendingModal.jsx";

export default function FeedPage({ session, onLogout }) {
  const { userId, username } = session;
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ learning: null, interests: {}, trending: null, source: "" });
  const [profile, setProfile] = useState(null);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [banner, setBanner] = useState(null);
  const [modal, setModal] = useState(null); // "trending" | "why" | "stats"
  const scroller = useRef(null);
  const viewed = useRef(new Set());
  const loadingMore = useRef(false);

  const showToast = (text) => { setToast({ text, id: Date.now() }); };
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);

  const loadProfile = useCallback(async () => {
    try {
      const p = await api.profile(userId);
      setProfile(p);
      setLiked(new Set(p.liked.map((x) => x.id)));
    } catch (e) { if (e.status === 404) onLogout(); }
  }, [userId]);

  const loadFeed = useCallback(async (reset = true) => {
    if (reset) setLoading(true);
    setError("");
    try {
      const f = await api.feed(userId, { limit: 10 });
      setItems(f.items);
      setMeta({ learning: f.learning, interests: f.interests, trending: f.trending, source: f.source });
      setActive(0);
      scroller.current?.scrollTo({ top: 0 });
    } catch (e) {
      if (e.status === 404) return onLogout();
      setError(e.message);
    } finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { loadFeed(); loadProfile(); }, []);

  // infinite scroll: fetch the next re-ranked batch near the end
  const loadMore = useCallback(async () => {
    if (loadingMore.current) return;
    loadingMore.current = true;
    try {
      const f = await api.feed(userId, { limit: 10, exclude: items.map((i) => i.post.id) });
      setItems((prev) => {
        const have = new Set(prev.map((i) => i.post.id));
        const fresh = f.items.filter((i) => !have.has(i.post.id)).map((i, k) => ({ ...i, rank: prev.length + k + 1 }));
        return [...prev, ...fresh];
      });
      setMeta((m) => ({ ...m, learning: f.learning, interests: f.interests, trending: f.trending }));
    } catch {} finally { loadingMore.current = false; }
  }, [userId, items]);

  // which reel is on screen
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.index));
    }, { root, threshold: 0.6 });
    root.querySelectorAll(".reel").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  useEffect(() => {
    if (items.length && active >= items.length - 3) loadMore();
    const item = items[active];
    if (!item || viewed.current.has(item.post.id)) return;
    const t = setTimeout(() => {
      viewed.current.add(item.post.id);
      api.interact(userId, item.post.id, "view").then((r) => setMeta((m) => ({ ...m, interests: r.interests, learning: r.learning }))).catch(() => {});
    }, 2500);
    return () => clearTimeout(t);
  }, [active, items.length]);

  async function interact(post, action) {
    try {
      const prevStage = meta.learning?.stage;
      if (action === "like") setLiked((s) => new Set(s).add(post.id));
      const r = await api.interact(userId, post.id, action);
      setMeta((m) => ({ ...m, interests: r.interests, learning: r.learning }));
      const t = TOPICS[post.topic]?.label || post.topic;
      if (action === "like") {
        showToast(`♥ Liked: more ${t} coming up`);
        setBanner({ text: `You liked a ${t} video. ${t} interest ${r.change.before.toFixed(2)} → ${r.change.after.toFixed(2)}. Your next videos are re-ranked.`, kind: "good" });
      }
      if (action === "skip") {
        showToast(`Got it: less ${t}`);
        setBanner({ text: `Skipped ${t}. ${t} interest ${r.change.before.toFixed(2)} → ${r.change.after.toFixed(2)}.`, kind: "warn" });
        scrollTo(active + 1);
      }
      if (action === "view_full") showToast(`✔ Watched fully: ${t} gets a boost`);
      if (prevStage !== r.learning.stage) {
        if (r.learning.stage === "learning") showToast("📈 Vibely is starting to learn you");
        if (r.learning.stage === "personalised") showToast("🎯 Your feed is now personalised!");
      }
      loadProfile();
    } catch (e) {
      if (action === "like") setLiked((s) => { const n = new Set(s); n.delete(post.id); return n; });
      showToast(`⚠ ${e.message}`);
    }
  }

  function scrollTo(i) {
    const el = scroller.current?.querySelector(`[data-index="${i}"]`);
    el?.scrollIntoView({ behavior: "smooth" });
  }

  async function refresh() {
    await loadFeed(false);
    setBanner(null);
    showToast("↻ Feed re-ranked with your latest activity");
  }

  async function boost(topic, minutes) {
    try {
      const tr = await api.boost(topic, minutes);
      setMeta((m) => ({ ...m, trending: tr }));
      setModal(null);
      await loadFeed(false);
      showToast(`🔥 ${TOPICS[topic].label} is trending now. Feed updated`);
    } catch (e) { showToast(`⚠ ${e.message}`); }
  }
  async function clearTrends() {
    const tr = await api.clearTrends().catch(() => null);
    if (tr) setMeta((m) => ({ ...m, trending: tr }));
    showToast("Boosts cleared");
  }
  async function reset() {
    await api.reset(userId).catch(() => {});
    viewed.current = new Set();
    setLiked(new Set());
    setBanner(null);
    await Promise.all([loadFeed(), loadProfile()]);
    showToast("Activity reset: back to a fresh mix");
  }

  // keyboard: ↑/↓ to move, L to like
  useEffect(() => {
    const onKey = (e) => {
      if (modal || e.target.tagName === "INPUT") return;
      if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); scrollTo(active + 1); }
      if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); scrollTo(active - 1); }
      if (e.key === "l" && items[active]) interact(items[active].post, "like");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const current = items[active];
  const stats = <StatsPanel learning={meta.learning} interests={meta.interests} profile={profile} onReset={reset} />;
  const trendMini = (
    <section className="panel">
      <h4>🔥 Trending now</h4>
      {Object.entries(meta.trending?.combined || {}).length ? Object.entries(meta.trending.combined).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, v]) => (
        <div key={t} className="trend-mini"><span>{TOPICS[t]?.emoji} {TOPICS[t]?.label || t}</span><small>{meta.trending.boosts?.[t] ? "boosted" : "live"}</small><b>{Math.round(v * 100)}%</b></div>
      )) : <p className="muted small">No trends yet.</p>}
      <button className="btn ghost full small" onClick={() => setModal("trending")}>Make a topic trend</button>
    </section>
  );

  return (
    <div className="app">
      <TopBar username={username} learning={meta.learning} onRefresh={refresh} onTrending={() => setModal("trending")} onStats={() => setModal("stats")} onLogout={onLogout} refreshing={loading} />
      <main className="stage">
        <aside className="side left">{stats}</aside>

        <section className="phone-wrap">
          <div className="phone">
            {banner && <div className={`change-banner ${banner.kind}`} key={banner.text}><span>{banner.text}</span><button onClick={refresh}>Show now ↻</button><button className="close" onClick={() => setBanner(null)}>✕</button></div>}
            {meta.learning?.stage === "discovery" && !loading && items.length > 0 && active === 0 && (
              <div className="coach">🧊 <b>Fresh mix for you.</b> Double-tap what you like, ⤼ skip what you don't. Your feed adapts.</div>
            )}
            <div className="reels" ref={scroller}>
              {loading && <div className="reel skeleton-reel"><div className="spinner" /></div>}
              {!loading && error && <div className="reel empty-reel"><p>⚠ {error}</p><button className="btn primary" onClick={() => loadFeed()}>Try again</button></div>}
              {!loading && !error && items.map((it, i) => (
                <ReelCard key={it.post.id} item={it} index={i} active={i === active} muted={muted} liked={liked.has(it.post.id)}
                  onLike={(p) => interact(p, "like")} onSkip={(p) => interact(p, "skip")} onWhy={() => setModal("why")}
                  onToggleMute={() => setMuted((m) => !m)} onViewFull={(p) => interact(p, "view_full")} />
              ))}
            </div>
            <div className="nav-hint">
              <button onClick={() => scrollTo(active - 1)} disabled={active === 0}>▲</button>
              <span>{items.length ? active + 1 : 0}/{items.length}</span>
              <button onClick={() => scrollTo(active + 1)}>▼</button>
            </div>
          </div>
          <p className="source-note">Videos: {meta.source.startsWith("pixabay") ? "Pixabay" : "backup set"} · ↑↓ to scroll · L to like</p>
        </section>

        <aside className="side right">
          <WhyPanel item={current} learning={meta.learning} />
          {trendMini}
        </aside>
      </main>

      {modal === "trending" && <TrendingModal trending={meta.trending} onBoost={boost} onClear={clearTrends} onClose={() => setModal(null)} />}
      {modal === "why" && (
        <div className="modal-back" onClick={() => setModal(null)}>
          <div className="modal glass" onClick={(e) => e.stopPropagation()}><button className="x" onClick={() => setModal(null)}>✕</button><WhyPanel item={current} learning={meta.learning} /></div>
        </div>
      )}
      {modal === "stats" && (
        <div className="modal-back" onClick={() => setModal(null)}>
          <div className="modal glass" onClick={(e) => e.stopPropagation()}><button className="x" onClick={() => setModal(null)}>✕</button>{stats}{trendMini}</div>
        </div>
      )}
      {toast && <div className="toast" key={toast.id}>{toast.text}</div>}
    </div>
  );
}
