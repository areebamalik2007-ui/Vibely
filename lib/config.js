// All tunable numbers live here.
export const TOPICS = {
  tech:    { label: "Tech",    emoji: "💻", q: "technology" },
  sports:  { label: "Sports",  emoji: "⚽", q: "sports" },
  food:    { label: "Food",    emoji: "🍜", q: "food cooking" },
  travel:  { label: "Travel",  emoji: "✈️", q: "travel" },
  music:   { label: "Music",   emoji: "🎵", q: "music concert" },
  nature:  { label: "Nature",  emoji: "🌿", q: "nature landscape" },
  animals: { label: "Animals", emoji: "🐾", q: "animals" },
  fitness: { label: "Fitness", emoji: "💪", q: "fitness workout" },
  city:    { label: "City",    emoji: "🌆", q: "city night" },
  art:     { label: "Art",     emoji: "🎨", q: "art painting" },
};
export const TOPIC_IDS = Object.keys(TOPICS);

// score = 5·interest·decay + 2·recency + 1·popularity + 3·trending − 4·seen   (every input is 0..1)
export const WEIGHTS = { interest: 5, recency: 2, popularity: 1, trending: 3, seen: 4 };
// New users: mix feed (no interest term, plus a per-user shuffle so every newcomer sees a different mix)
export const COLD_WEIGHTS = { recency: 2, popularity: 2, trending: 3, mix: 2, seen: 4 };

export const SIGNALS = { like: 1.0, view_full: 0.5, view: 0.2, skip: -0.5 };
export const DECLARED_WEIGHT = 1.5;          // interests picked on the Interests page
export const HALF_LIFE_MS = 30 * 60 * 1000;  // interest halves every 30 min → feed visibly adapts in a demo
export const RECENCY_HALF_LIFE_MS = 24 * 3600 * 1000;
export const LEARN_ACTIONS = 5;              // likes/skips until the feed is fully personalised

export const DIVERSITY = { window: 10, maxPerTopic: 3, coldMaxPerTopic: 1, exploreEvery: 5 };
export const LIMITS = { feedDefault: 10, feedMax: 50, seenCap: 200, likedCap: 100, activityCap: 60, excludeCap: 150 };

export const POSTS_TTL_SEC = 24 * 3600;
export const PIXABAY_PER_TOPIC = 15;
export const TREND_BUCKET_MS = 10 * 60 * 1000;  // live trending = likes in the last ~30 min
export const TREND_MIN_MASS = 3;                // one like alone can't make a topic "trending"
