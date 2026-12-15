import { route, json } from "../../lib/http.js";
import * as v from "../../lib/validate.js";
import { verifyPassword, dummyVerify } from "../../lib/auth.js";
import { getAccount, getUser, newUser, saveUser } from "../../lib/store.js";

export default route(["POST"], async (req, res) => {
  const username = v.username(req.data.username);
  const password = v.password(req.data.password);
  const acc = await getAccount(username);
  const ok = acc ? verifyPassword(password, acc.salt, acc.passHash) : dummyVerify(password);
  if (!ok) throw new v.HttpError(401, "Wrong username or password");
  if (!(await getUser(acc.userId))) await saveUser(newUser(acc.userId, username)); // self-heal
  json(res, 200, { userId: acc.userId, username, isNew: false });
});
