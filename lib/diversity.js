// Greedy re-rank:
//  • max 3 videos per topic in every block of 10 (new users: max 1 → a real mix)
//  • avoid the same topic twice in a row
//  • every 5th slot explores a topic the user hasn't shown interest in (breaks the filter bubble)
import { DIVERSITY } from "./config.js";

export function diversify(scored, limit, { interests = {}, alpha = 0 } = {}) {
  const cold = alpha === 0;
  const maxPer = cold ? DIVERSITY.coldMaxPerTopic : DIVERSITY.maxPerTopic;
  const nTopics = new Set(scored.map((s) => s.post.topic)).size;
  const top = new Set(Object.entries(interests).filter(([, v]) => v > 0.3).map(([t]) => t));
  let remaining = [...scored].sort((a, b) => b.score - a.score || (a.post.id < b.post.id ? -1 : 1));
  const out = [];
  let blockCounts = {};

  for (let slot = 0; slot < limit && remaining.length; slot++) {
    if (slot % DIVERSITY.window === 0) blockCounts = {};
    const prev = out[out.length - 1]?.post.topic;
    let pick = null;

    if (!cold && (slot + 1) % DIVERSITY.exploreEvery === 0) {
      pick = remaining.find((s) => !top.has(s.post.topic) && (interests[s.post.topic] || 0) > -0.05 &&
        (interests[s.post.topic] || 0) < 0.3 && !s.signals.seen && !blockCounts[s.post.topic]);
      if (pick) pick = { ...pick, explore: true };
    }
    if (!pick) {
      const cap = nTopics >= Math.ceil(DIVERSITY.window / maxPer) ? maxPer : DIVERSITY.window;
      pick = remaining.find((s) => (blockCounts[s.post.topic] || 0) < cap && s.post.topic !== prev)
        || remaining.find((s) => (blockCounts[s.post.topic] || 0) < cap)
        || remaining[0];
    }
    remaining = remaining.filter((s) => s.post.id !== pick.post.id);
    blockCounts[pick.post.topic] = (blockCounts[pick.post.topic] || 0) + 1;
    out.push(pick);
  }
  return out;
}
