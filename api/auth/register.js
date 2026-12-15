import { route, json } from "../../lib/http.js";
import * as v from "../../lib/validate.js";
import { hashPassword, newId } from "../../lib/auth.js";
import { createAccount, newUser, saveUser } from "../../lib/store.js";

export default route(["POST"], async (req, res) => {
  const username = v.username(req.data.username);
  const password = v.password(req.data.password);
  const userId = newId();
  const ok = await createAccount(username, { userId, ...hashPassword(password) });
  if (!ok) throw new v.HttpError(409, "That username is taken");
  await saveUser(newUser(userId, username));
  json(res, 201, { userId, username, isNew: true });
});
