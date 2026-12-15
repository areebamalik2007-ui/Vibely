import React, { useState } from "react";
import { api, TOPICS } from "../api.js";

export default function InterestsPage({ session, onDone }) {
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const toggle = (t) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  async function go() {
    setBusy(true);
    try { if (picked.length) await api.setInterests(session.userId, picked); } catch {}
    onDone();
  }

  return (
    <div className="onboard">
      <div className="blob b1" /><div className="blob b2" />
      <div className="onboard-card glass">
        <div className="brand-row"><div className="logo-mark" /><span className="brand-name">Vibely</span></div>
        <h1>Hi {session.username} 👋</h1>
        <p className="lead">Want to give us a head start? <b>Totally optional.</b> Skip it and we'll show you a fresh mix, then learn from what you like.</p>
        <div className="topic-grid">
          {Object.entries(TOPICS).map(([id, t]) => (
            <button key={id} className={`topic-card ${picked.includes(id) ? "on" : ""}`} onClick={() => toggle(id)}>
              <span className="emoji">{t.emoji}</span>{t.label}
              {picked.includes(id) && <span className="tick">✓</span>}
            </button>
          ))}
        </div>
        <button className="btn primary big" onClick={go} disabled={busy}>
          {picked.length ? `Continue with ${picked.length} interest${picked.length > 1 ? "s" : ""} →` : "Skip, show me a mix →"}
        </button>
      </div>
    </div>
  );
}
