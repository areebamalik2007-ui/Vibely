import test from "node:test";
import assert from "node:assert";
import { scorePosts, normaliseInterests, decayedInterests, learning } from "../lib/rank.js";
import { diversify } from "../lib/diversity.js";
import POSTS from "../data/posts.js";

const now = Date.now();
const rank = (user, trends = {}, limit = 10) => {
  const interests = normaliseInterests(decayedInterests(user, now));
  const { alpha } = learning(user, interests);
  return diversify(scorePosts({ posts: POSTS, user, interests, alpha, trends, now }), limit, { interests, alpha });
};
const topics = (r) => r.map((x) => x.post.topic);
const fresh = (id) => ({ id, interests: {}, seen: [], liked: [], activity: [], actions: 0 });

test("new user gets a real mix (10 different topics in the first 10)", () => {
  assert.equal(new Set(topics(rank(fresh("u1")))).size, 10);
});
test("two new users get different mixes", () => {
  assert.notDeepEqual(rank(fresh("aaaaaaaa")).map((x) => x.post.id), rank(fresh("bbbbbbbb")).map((x) => x.post.id));
});
test("likes shift the feed toward that topic", () => {
  const u = { ...fresh("u2"), actions: 5, interests: { food: { w: 3, t: now } } };
  const r = rank(u);
  assert.equal(r[0].post.topic, "food");
  assert.ok(topics(r).filter((t) => t === "food").length <= 3, "max 3 per topic in top 10");
});
test("old interests fade: a 2h-old like loses to a fresh one", () => {
  const u = { ...fresh("u3"), actions: 5, interests: { sports: { w: 3, t: now - 2 * 3600e3 }, art: { w: 1, t: now } } };
  const i = normaliseInterests(decayedInterests(u, now));
  assert.ok(i.art > i.sports);
});
test("interest is normalised to -1..1", () => {
  const i = normaliseInterests({ food: 50, tech: -10 });
  assert.equal(i.food, 1); assert.ok(i.tech >= -1);
});
test("trending topic appears but doesn't take over", () => {
  const r = rank({ ...fresh("u4"), actions: 5, interests: { tech: { w: 2, t: now } } }, { animals: 1 });
  const n = topics(r).filter((t) => t === "animals").length;
  assert.ok(n >= 1 && n <= 3);
});
test("seen posts drop down", () => {
  const first = rank(fresh("u5"))[0].post.id;
  assert.notEqual(rank({ ...fresh("u5"), seen: [first] })[0].post.id, first);
});
test("exploration slot appears for known users", () => {
  assert.ok(rank({ ...fresh("u6"), actions: 5, interests: { food: { w: 3, t: now } } }).some((x) => x.explore));
});
