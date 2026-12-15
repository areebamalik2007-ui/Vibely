import { HttpError } from "./validate.js";

export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

export const error = (res, status, message) => json(res, status, { error: message });

function readBody(req) {
  if (req.method === "GET" || req.method === "DELETE" || req.method === "OPTIONS") return {};
  let b;
  try { b = req.body; } catch { throw new HttpError(400, "Invalid JSON body"); }
  if (b == null) return {};
  if (typeof b === "string" || (typeof Buffer !== "undefined" && Buffer.isBuffer(b))) {
    const s = b.toString();
    if (!s.trim()) return {};
    try { b = JSON.parse(s); } catch { throw new HttpError(400, "Invalid JSON body"); }
  }
  return b && typeof b === "object" && !Array.isArray(b) ? b : {};
}

// Wraps a handler: CORS, method guard (405), JSON parsing (400), and no unhandled 500s leaking stack traces.
export function route(methods, fn) {
  return async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", [...methods, "OPTIONS"].join(", "));
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
    if (!methods.includes(req.method)) {
      res.setHeader("Allow", methods.join(", "));
      return error(res, 405, `Method ${req.method} not allowed. Use ${methods.join(" or ")}.`);
    }
    try {
      req.data = readBody(req);
      req.q = req.query || {};
      await fn(req, res);
    } catch (e) {
      if (e instanceof HttpError) return error(res, e.status, e.message);
      console.error(e);
      return error(res, 500, "Something went wrong. Please try again.");
    }
  };
}
