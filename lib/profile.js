import { decayedInterests, normaliseInterests, learning } from "./rank.js";
import { getPosts } from "./posts.js";

export async function profileView(user) {
  const now = Date.now();
  const interests = normaliseInterests(decayedInterests(user, now));
  const { byId } = await getPosts();
  const liked = user.liked.map((id) => byId[id]).filter(Boolean).reverse();
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    actions: user.actions,
    interests: Object.fromEntries(Object.entries(interests).sort((a, b) => b[1] - a[1])),
    learning: learning(user, interests),
    liked,
    activity: user.activity.slice(0, 30),
    seenCount: user.seen.length,
  };
}
