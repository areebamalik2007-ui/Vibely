// Upstash Redis client. Falls back to an in-memory store when no credentials are set
// (local dev / emergency), so the app never crashes because the database is missing.
import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

class MemoryKV {
  constructor() { this.m = new Map(); this.exp = new Map(); }
  _alive(k) {
    const e = this.exp.get(k);
    if (e && e < Date.now()) { this.m.delete(k); this.exp.delete(k); return false; }
    return this.m.has(k);
  }
  async get(k) { return this._alive(k) ? structuredClone(this.m.get(k)) : null; }
  async set(k, v, opts = {}) {
    if (opts.nx && this._alive(k)) return null;
    this.m.set(k, structuredClone(v));
    if (opts.ex) this.exp.set(k, Date.now() + opts.ex * 1000); else this.exp.delete(k);
    return "OK";
  }
  async del(k) { const had = this.m.delete(k); this.exp.delete(k); return had ? 1 : 0; }
  async hincrbyfloat(k, f, n) {
    const h = this._alive(k) ? this.m.get(k) : {};
    h[f] = (Number(h[f]) || 0) + Number(n);
    this.m.set(k, h);
    return h[f];
  }
  async hgetall(k) { return this._alive(k) ? { ...this.m.get(k) } : null; }
  async expire(k, s) { if (!this.m.has(k)) return 0; this.exp.set(k, Date.now() + s * 1000); return 1; }
}

export const storage = url && token ? "upstash" : "memory";
export const kv = url && token ? new Redis({ url, token }) : (globalThis.__feedsenseKV ||= new MemoryKV());
