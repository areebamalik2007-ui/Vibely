import test from "node:test";
import assert from "node:assert";
import { call } from "./helpers.js";
import register from "../api/auth/register.js";
import login from "../api/auth/login.js";
import feed from "../api/feed/[userId].js";
import interact from "../api/interact.js";
import user from "../api/user/[userId].js";
import trending from "../api/trending.js";

const name = "tester" + Math.floor(Math.random() * 1e6);
let uid;

test("register / duplicate / login / wrong password", async () => {
  const r = await call(register, { method: "POST", body: { username: name, password: "pass1" } });
  assert.equal(r.status, 201); uid = r.data.userId;
  assert.equal((await call(register, { method: "POST", body: { username: name, password: "x1234" } })).status, 409);
  assert.equal((await call(login, { method: "POST", body: { username: name, password: "pass1" } })).status, 200);
  const bad1 = await call(login, { method: "POST", body: { username: name, password: "nope1" } });
  const bad2 = await call(login, { method: "POST", body: { username: "ghost_user", password: "nope1" } });
  assert.equal(bad1.status, 401); assert.equal(bad1.data.error, bad2.data.error);
});
test("bad input → 400 / 404 / 405, never 500", async () => {
  assert.equal((await call(register, { method: "POST", body: "{oops" })).status, 400);
  assert.equal((await call(register, { method: "POST", body: {} })).status, 400);
  assert.equal((await call(register, { method: "GET" })).status, 405);
  assert.equal((await call(feed, { query: { userId: "does-not-exist-123" } })).status, 404);
  assert.equal((await call(interact, { method: "POST", body: { userId: uid, postId: "fb001", action: "dance" } })).status, 400);
  assert.equal((await call(interact, { method: "POST", body: { userId: uid, postId: "nope", action: "like" } })).status, 404);
  assert.equal((await call(trending, { method: "POST", body: { topic: "quantum" } })).status, 400);
});
test("new user → mix feed; limit is clamped", async () => {
  const f = await call(feed, { query: { userId: uid, limit: "9999" } });
  assert.equal(f.status, 200); assert.equal(f.data.items.length, 50);
  assert.equal(f.data.learning.stage, "discovery");
  const small = await call(feed, { query: { userId: uid, limit: "-3" } });
  assert.equal(small.data.items.length, 1);
});
test("likes move the feed and change stage", async () => {
  for (const id of ["fb011", "fb012", "fb013"]) await call(interact, { method: "POST", body: { userId: uid, postId: id, action: "like" } });
  const dup = await call(interact, { method: "POST", body: { userId: uid, postId: "fb011", action: "like" } });
  assert.equal(dup.data.duplicate, true);
  const f = await call(feed, { query: { userId: uid } });
  assert.equal(f.data.learning.stage, "learning");
  assert.equal(f.data.items[0].post.topic, "food");
  assert.match(f.data.items[0].reason, /liked 3 Food/);
  const tr = await call(trending, {});
  assert.ok(tr.data.live.food > 0, "live trending comes from real likes");
});
test("profile shows likes; reset clears", async () => {
  const p = await call(user, { query: { userId: uid } });
  assert.equal(p.data.liked.length, 3);
  const r = await call(user, { method: "DELETE", query: { userId: uid } });
  assert.equal(r.data.liked.length, 0); assert.equal(r.data.learning.stage, "discovery");
});
