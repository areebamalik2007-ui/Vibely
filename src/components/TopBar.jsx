import React from "react";
import { topicColor } from "../api.js";

const STAGES = {
  discovery: { icon: "🧊", label: "Discovering you" },
  learning: { icon: "📈", label: "Learning you" },
  personalised: { icon: "🎯", label: "Personalised" },
};

export default function TopBar({ username, learning, onRefresh, onTrending, onStats, onLogout, refreshing }) {
  const s = STAGES[learning?.stage] || STAGES.discovery;
  return (
    <header className="topbar">
      <div className="brand-row"><div className="logo-mark" /><span className="brand-name">Vibely</span><span className="tag-sub hide-sm">Your feed, your vibe.</span></div>
      <div className={`stage-pill ${learning?.stage || "discovery"}`}>
        <span>{s.icon}</span>{s.label}
        {learning && learning.stage !== "personalised" && <small>{learning.progress}/{learning.target}</small>}
      </div>
      <div className="top-actions">
        <button className="btn ghost" onClick={onRefresh} disabled={refreshing}>{refreshing ? "…" : "↻"} <span className="hide-sm">Refresh feed</span></button>
        <button className="btn ghost" onClick={onTrending}>🔥 <span className="hide-sm">Trending</span></button>
        <button className="btn ghost show-md" onClick={onStats}>📊</button>
        <div className="me">
          <span className="av" style={{ background: topicColor(username) }}>{username[0].toUpperCase()}</span>
          <b className="hide-sm">{username}</b>
        </div>
        <button className="btn ghost" onClick={onLogout} title="Log out">⎋ <span className="hide-sm">Logout</span></button>
      </div>
    </header>
  );
}
