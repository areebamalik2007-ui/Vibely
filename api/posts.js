// GET all cached posts (debug / judges). Optional ?topic=food
import { route, json } from "../lib/http.js";
import { getPosts } from "../lib/posts.js";

export default route(["GET"], async (req, res) => {
  const { posts, source } = await getPosts();
  const topic = typeof req.q.topic === "string" ? req.q.topic.toLowerCase() : "";
  const list = topic ? posts.filter((p) => p.topic === topic) : posts;
  json(res, 200, { source, count: list.length, posts: list });
});
