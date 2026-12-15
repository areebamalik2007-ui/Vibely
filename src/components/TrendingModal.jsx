import React, { useState } from "react";
import { TOPICS } from "../api.js";

export default function TrendingModal({ trending, onBoost, onClear, onClose }) {
  const [topic, setTopic] = useState("food");
  const [minutes, setMinutes] = useState(15);
  const entries = Object.entries(trending?.combined || {}).sort((a, b) => b[1] - a[1]);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal glass" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose}>✕</button>
        <h2>🔥 Trending</h2>
        <p className="muted small">Live trends come from what <b>all users</b> are liking right now. You can also push a topic to test how the feed reacts.</p>
        <div className="trend-list">
          {entries.length ? entries.map(([t, v]) => (
            <div key={t} className="trend-row">
              <span>{TOPICS[t]?.emoji} {TOPICS[t]?.label || t}</span>
              <small>{trending.boosts?.[t] ? "boosted" : "live"}</small>
              <div className="track"><i style={{ width: `${v * 100}%` }} /></div>
              <b>{Math.round(v * 100)}%</b>
            </div>
          )) : <p className="muted small">Nothing trending yet. Likes from users create trends.</p>}
        </div>
        <h4>Make a topic trend</h4>
        <div className="topic-mini">
          {Object.entries(TOPICS).map(([id, t]) => (
            <button key={id} className={`chip-btn ${topic === id ? "on" : ""}`} onClick={() => setTopic(id)}>{t.emoji} {t.label}</button>
          ))}
        </div>
        <div className="row">
          {[5, 15, 30, 60].map((m) => <button key={m} className={`chip-btn ${minutes === m ? "on" : ""}`} onClick={() => setMinutes(m)}>{m} min</button>)}
        </div>
        <div className="row end">
          <button className="btn ghost" onClick={onClear}>Clear boosts</button>
          <button className="btn primary" onClick={() => onBoost(topic, minutes)}>Make {TOPICS[topic].label} trend →</button>
        </div>
      </div>
    </div>
  );
}
