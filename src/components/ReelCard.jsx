import React, { useEffect, useRef, useState } from "react";
import { TOPICS, topicColor, fmt } from "../api.js";

export default function ReelCard({ item, index, active, muted, liked, onLike, onSkip, onWhy, onToggleMute, onViewFull }) {
  const { post } = item;
  const videoRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [burst, setBurst] = useState(0);
  const sentFull = useRef(false);
  const hasVideo = post.videoUrl && !videoFailed;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active, hasVideo]);

  function like() {
    setBurst((b) => b + 1);
    if (!liked) onLike(post);
  }

  function onTime(e) {
    const v = e.currentTarget;
    if (!v.duration) return;
    const p = v.currentTime / v.duration;
    setProgress(p);
    if (p >= 0.8 && !sentFull.current) { sentFull.current = true; onViewFull(post); }
  }

  const t = TOPICS[post.topic] || { label: post.topic, emoji: "#" };

  return (
    <article className={`reel ${item.explore ? "is-explore" : ""}`} data-index={index}>
      <div className="reel-bg" style={{ backgroundImage: post.thumb && !imgFailed ? `url(${post.thumb})` : undefined, "--h": topicColor(post.topic) }} />
      <div className="reel-media" onDoubleClick={like}>
        {hasVideo ? (
          <video
            ref={videoRef}
            src={post.videoUrl}
            poster={post.thumb || undefined}
            muted={muted}
            loop
            playsInline
            preload={active ? "auto" : "metadata"}
            onTimeUpdate={onTime}
            onError={() => setVideoFailed(true)}
          />
        ) : !imgFailed && post.thumb ? (
          <img className={`kenburns ${active ? "run" : ""}`} src={post.thumb} alt="" onError={() => setImgFailed(true)} />
        ) : (
          <div className="media-fallback" style={{ "--h": topicColor(post.topic) }}><span>{t.emoji}</span></div>
        )}
        {burst > 0 && <div key={burst} className="heart-burst">♥</div>}
      </div>

      <div className="reel-top">
        <span className="rank-pill">#{item.rank}</span>
        {item.explore && <span className="explore-pill">✦ Explore</span>}
        {videoFailed && <span className="ghost-pill">Video unavailable, showing preview</span>}
      </div>

      <div className="reel-side">
        <button className={`side-btn ${liked ? "liked" : ""}`} onClick={like} aria-label="Like">
          <span className="ic">{liked ? "♥" : "♡"}</span><small>{fmt((post.likes || 0) + (liked ? 1 : 0))}</small>
        </button>
        <button className="side-btn" onClick={() => onSkip(post)} aria-label="Not interested">
          <span className="ic">⤼</span><small>Skip</small>
        </button>
        <button className="side-btn" onClick={onWhy} aria-label="Why this">
          <span className="ic">ⓘ</span><small>Why</small>
        </button>
        {hasVideo && (
          <button className="side-btn" onClick={onToggleMute} aria-label="Sound">
            <span className="ic">{muted ? "🔇" : "🔊"}</span><small>{muted ? "Muted" : "Sound"}</small>
          </button>
        )}
      </div>

      <div className="reel-bottom">
        <div className="author">
          {post.authorImage ? <img src={post.authorImage} alt="" /> : <span className="av" style={{ background: topicColor(post.author) }}>{(post.author || "?")[0].toUpperCase()}</span>}
          <b>@{post.author}</b>
        </div>
        <h3>{post.title}</h3>
        <div className="tagrow">
          <span className="topic-chip" style={{ "--c": topicColor(post.topic) }}>{t.emoji} {t.label}</span>
          {post.tags.filter((x) => x !== post.topic).slice(0, 2).map((x) => <span key={x} className="tag">#{x}</span>)}
        </div>
        <button className="why-pill" onClick={onWhy}><b>Why this?</b> {item.reason}</button>
      </div>

      {hasVideo && <div className="progress"><i style={{ width: `${progress * 100}%` }} /></div>}
    </article>
  );
}
