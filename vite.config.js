import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

// Runs the /api functions inside the Vite dev server, so `npm run dev` works locally
// exactly like Vercel (no Vercel CLI login needed).
function vercelApiDev() {
  return {
    name: "vercel-api-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith("/api/")) return next();
        const url = new URL(req.url, "http://localhost");
        const segs = url.pathname.replace(/^\/api\//, "").split("/").filter(Boolean);
        const query = Object.fromEntries(url.searchParams);
        let dir = path.resolve("api");
        let file = null;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i], last = i === segs.length - 1;
          if (last && fs.existsSync(path.join(dir, s + ".js"))) { file = path.join(dir, s + ".js"); break; }
          if (!last && fs.existsSync(path.join(dir, s)) && fs.statSync(path.join(dir, s)).isDirectory()) { dir = path.join(dir, s); continue; }
          const dyn = fs.readdirSync(dir).find((f) => /^\[.+\](\.js)?$/.test(f));
          if (!dyn) break;
          query[dyn.replace(/^\[|\](\.js)?$/g, "")] = decodeURIComponent(s);
          if (dyn.endsWith(".js")) { if (last) file = path.join(dir, dyn); break; }
          dir = path.join(dir, dyn);
        }
        if (!file) { res.statusCode = 404; res.setHeader("Content-Type", "application/json"); return res.end('{"error":"Not found"}'); }
        let body = "";
        for await (const c of req) body += c;
        req.query = query;
        req.body = body;
        try { (await server.ssrLoadModule(file)).default(req, res); }
        catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: e.message })); }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [react(), vercelApiDev()] };
});
