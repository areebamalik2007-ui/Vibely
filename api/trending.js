// GET current trending · POST { topic, minutes } to boost (minutes: 0 removes) · DELETE clears boosts
import { route, json } from "../lib/http.js";
import * as v from "../lib/validate.js";
import { getTrends, setBoost, clearBoosts } from "../lib/store.js";

export default route(["GET", "POST", "DELETE"], async (req, res) => {
  if (req.method === "POST") {
    const topic = v.topic(req.data.topic);
    const minutes = v.clampInt(req.data.minutes, 0, 120, 15);
    await setBoost(topic, minutes);
  }
  if (req.method === "DELETE") await clearBoosts();
  json(res, 200, await getTrends());
});
