// GET /api/feed/:userId?limit=10&exclude=id1,id2
import { route, json } from "../../lib/http.js";
import * as v from "../../lib/validate.js";
import { requireUser, getTrends } from "../../lib/store.js";
import { getPosts } from "../../lib/posts.js";
import { decayedInterests, normaliseInterests, learning, scorePosts, explain } from "../../lib/rank.js";
import { diversify } from "../../lib/diversity.js";
import { LIMITS } from "../../lib/config.js";

export default route(["GET"], async (req, res) => {
  const user = await requireUser(v.userId(req.q.userId));
  const limit = v.clampInt(req.q.limit, 1, LIMITS.feedMax, LIMITS.feedDefault);
  const exclude = new Set(String(req.q.exclude || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, LIMITS.excludeCap));
  const now = Date.now();

  const [{ posts, source }, trends] = await Promise.all([getPosts(), getTrends()]);
  const interests = normaliseInterests(decayedInterests(user, now));
  const learn = learning(user, interests);
  let candidates = posts.filter((p) => !exclude.has(p.id));
  if (candidates.length < limit) candidates = posts; // never return an empty feed

  const scored = scorePosts({ posts: candidates, user, interests, alpha: learn.alpha, trends: trends.combined, now });
  const ranked = diversify(scored, limit, { interests, alpha: learn.alpha });

  json(res, 200, {
    userId: user.id,
    source,
    learning: learn,
    interests: Object.fromEntries(Object.entries(interests).sort((a, b) => b[1] - a[1])),
    trending: trends,
    items: ranked.map((it, i) => ({
      rank: i + 1,
      post: it.post,
      score: Math.round(it.score * 100) / 100,
      explore: Boolean(it.explore),
      parts: it.parts,
      ...explain(it, { user, interests, alpha: learn.alpha, now }),
    })),
  });
});
