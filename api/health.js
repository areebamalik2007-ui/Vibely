import { route, json } from "../lib/http.js";
import { storage } from "../lib/redis.js";

export default route(["GET"], async (req, res) => {
  json(res, 200, { status: "ok", storage, pixabay: Boolean(process.env.PIXABAY_API_KEY), time: new Date().toISOString() });
});
