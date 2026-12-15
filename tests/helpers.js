// Calls Vercel-style handlers directly with fake req/res objects.
export async function call(handler, { method = "GET", query = {}, body } = {}) {
  const req = { method, query, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) };
  let status = 200, out = "";
  const headers = {};
  const res = {
    set statusCode(v) { status = v; }, get statusCode() { return status; },
    setHeader: (k, v) => (headers[k.toLowerCase()] = v),
    end: (s = "") => { out = s; },
  };
  await handler(req, res);
  return { status, headers, data: out ? JSON.parse(out) : null };
}
