// POST { userId, postId, action: like | skip | view | view_full }
import { route, json } from "../lib/http.js";
import * as v from "../lib/validate.js";
import { requireUser, saveUser, bumpTrend } from "../lib/store.js";
import { getPosts } from "../lib/posts.js";
import { decayedInterests, normaliseInterests, learning } from "../lib/rank.js";
import { SIGNALS, HALF_LIFE_MS, LIMITS } from "../lib/config.js";

export default route(["POST"], async (req, res) => {
  const userId = v.userId(req.data.userId);
  const postId = v.postId(req.data.postId);
  const action = v.action(req.data.action);
  const [user, { byId }] = await Promise.all([requireUser(userId), getPosts()]);
  const post = byId[postId];
  if (!post) throw new v.HttpError(404, "Post not found");

  const now = Date.now();
  const before = normaliseInterests(decayedInterests(user, now));

  const duplicateLike = action === "like" && user.liked.includes(postId);
  const duplicateView = (action === "view" || action === "view_full") &&
    user.activity.some((a) => a.postId === postId && a.action === action);

  if (!duplicateLike && !duplicateView) {
    // decay this topic up to now, then add the new signal
    const cur = user.interests[post.topic];
    const w = cur ? cur.w * Math.pow(0.5, (now - cur.t) / HALF_LIFE_MS) : 0;
    user.interests[post.topic] = { w: w + SIGNALS[action], t: now, ...(cur?.declared ? { declared: true } : {}) };

    if (action === "like") user.liked = [...user.liked, postId].slice(-LIMITS.likedCap);
    if (action === "like" || action === "skip" || action === "view_full") user.actions += 1;
    if (!user.seen.includes(postId)) user.seen = [...user.seen, postId].slice(-LIMITS.seenCap);
    user.activity = [{ postId, action, topic: post.topic, title: post.title, thumb: post.thumb, ts: now }, ...user.activity].slice(0, LIMITS.activityCap);
    await saveUser(user);
    if (action === "like") await bumpTrend(post.topic, 1);
    if (action === "view_full") await bumpTrend(post.topic, 0.3);
  }

  const after = normaliseInterests(decayedInterests(user, now));
  json(res, 200, {
    ok: true,
    duplicate: duplicateLike || duplicateView,
    action,
    topic: post.topic,
    change: { before: before[post.topic] || 0, after: after[post.topic] || 0 },
    interests: Object.fromEntries(Object.entries(after).sort((a, b) => b[1] - a[1])),
    learning: learning(user, after),
  });
});
