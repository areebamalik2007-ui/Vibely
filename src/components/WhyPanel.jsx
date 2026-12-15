import React from "react";
import { TOPICS } from "../api.js";

const LABELS = { interest: "Your interest", recency: "Freshness", popularity: "Popularity", trending: "Trending", mix: "New-user mix", seen: "Already seen" };

export default function WhyPanel({ item, learning }) {
  if (!item) return <section className="panel"><h4>Why this video?</h4><p className="muted small">Scroll the feed to see the reasoning.</p></section>;
  const parts = Object.entries(item.parts).filter(([k, v]) => Math.abs(v) >= 0.01 || k === "interest");
  const max = Math.max(1, ...parts.map(([, v]) => Math.abs(v)));
  return (
    <section className="panel why">
      <h4>Why video #{item.rank}?</h4>
      <p className="why-main">{item.reason}</p>
      {item.chips.length > 0 && <div className="chips">{item.chips.map((c) => <span key={c} className="chip">{c}</span>)}</div>}
      <div className="parts">
        {parts.map(([k, v]) => (
          <div key={k} className="part">
            <span>{k === "interest" ? `${TOPICS[item.post.topic]?.emoji || ""} ${LABELS[k]}` : LABELS[k]}</span>
            <div className="track"><i className={v < 0 ? "neg" : ""} style={{ width: `${(Math.abs(v) / max) * 100}%` }} /></div>
            <em className={v < 0 ? "neg" : ""}>{v > 0 ? "+" : ""}{v.toFixed(2)}</em>
          </div>
        ))}
      </div>
      <div className="total"><span>Total score</span><b>{item.score.toFixed(2)}</b></div>
      <p className="muted tiny">
        {learning?.alpha === 0
          ? "New user: no interest weight yet, so the feed mixes topics."
          : `Personal weight ${Math.round((learning?.alpha || 0) * 100)}%: interest counts more as we learn you.`}
      </p>
      <div className="tagline">{item.reasonTags.map((t) => <code key={t}>{t}</code>)}</div>
    </section>
  );
}
