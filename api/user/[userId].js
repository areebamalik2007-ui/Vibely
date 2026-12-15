// GET profile · PUT { interests: [...] } · DELETE (reset activity, keeps account)
import { route, json } from "../../lib/http.js";
import * as v from "../../lib/validate.js";
import { requireUser, saveUser } from "../../lib/store.js";
import { profileView } from "../../lib/profile.js";
import { DECLARED_WEIGHT } from "../../lib/config.js";

export default route(["GET", "PUT", "DELETE"], async (req, res) => {
  const user = await requireUser(v.userId(req.q.userId));

  if (req.method === "PUT") {
    const { valid, ignored } = v.topicList(req.data.interests);
    const now = Date.now();
    for (const t of valid) user.interests[t] = { w: DECLARED_WEIGHT, t: now, declared: true };
    await saveUser(user);
    return json(res, 200, { ...(await profileView(user)), ignored });
  }
  if (req.method === "DELETE") {
    Object.assign(user, { interests: {}, seen: [], liked: [], activity: [], actions: 0 });
    await saveUser(user);
    return json(res, 200, { reset: true, ...(await profileView(user)) });
  }
  json(res, 200, await profileView(user));
});
