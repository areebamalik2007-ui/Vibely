import React from "react";
import { TOPICS, topicColor, ago } from "../api.js";

const STAGE_TEXT = {
  discovery: "You're new, so you're seeing a mix of everything. Like or skip a few videos.",
  learning: "Getting to know you. Each like or skip moves your feed.",
  personalised: "Your feed is tuned to you, with a few surprises to keep it fresh.",
};
const ACT = { like: ["♥", "Liked", "var(--pink)"], skip: ["⤼", "Skipped", "var(--warn)"], view: ["👁", "Watched", "var(--muted)"], view_full: ["✔", "Watched fully", "var(--mint)"] };

export default function StatsPanel({ learning, interests, profile, onReset }) {
  const entries = Object.entries(interests || {}).slice(0, 8);
  const liked = profile?.liked || [];
  const activity = (profile?.activity || []).filter((a) => a.action !== "view").slice(0, 8);
  const pct = learning ? (learning.progress / learning.target) * 100 : 0;
  return (
    <div className="side-stack">
      <section className="panel">
        <h4>How well we know you</h4>
        <div className="learn-bar"><i style={{ width: `${pct}%` }} /></div>
        <p className="muted small">{STAGE_TEXT[learning?.stage || "discovery"]}</p>
      </section>

      <section className="panel">
        <h4>Your taste profile <span className="live-dot" /> </h4>
        {entries.length ? entries.map(([t, v]) => (
          <div className="ibar" key={t}>
            <span>{TOPICS[t]?.emoji} {TOPICS[t]?.label || t}</span>
            <div className="track"><div className={`fill ${v >= 0 ? "pos" : "neg"}`} style={{ left: v >= 0 ? "50%" : `${50 - Math.abs(v) * 50}%`, width: `${Math.abs(v) * 50}%` }} /></div>
            <em>{v > 0 ? "+" : ""}{v.toFixed(2)}</em>
          </div>
        )) : <p className="muted small">No signals yet. Your likes will show up here.</p>}
      </section>

      <section className="panel">
        <h4>♥ Liked videos <span className="count">{liked.length}</span></h4>
        {liked.length ? (
          <div className="liked-grid">
            {liked.slice(0, 9).map((p) => (
              <div key={p.id} className="liked-thumb" title={p.title} style={{ "--h": topicColor(p.topic) }}>
                {p.thumb ? <img src={p.thumb} alt="" onError={(e) => (e.currentTarget.style.display = "none")} /> : null}
                <span>{TOPICS[p.topic]?.emoji}</span>
              </div>
            ))}
          </div>
        ) : <p className="muted small">Double-tap a video or press ♡ to like it.</p>}
      </section>

      <section className="panel">
        <h4>Recent activity</h4>
        {activity.length ? (
          <ul className="activity">
            {activity.map((a, i) => {
              const [ic, label, c] = ACT[a.action] || ["•", a.action, "var(--muted)"];
              return (
                <li key={i}><span className="aic" style={{ color: c, background: `color-mix(in srgb, ${c} 18%, transparent)` }}>{ic}</span>
                  <div><b>{label}</b> {a.title}<small>{TOPICS[a.topic]?.emoji} {a.topic} · {ago(a.ts)}</small></div></li>
              );
            })}
          </ul>
        ) : <p className="muted small">Nothing yet.</p>}
        <button className="btn ghost full small" onClick={onReset}>Reset my activity</button>
      </section>
    </div>
  );
}
