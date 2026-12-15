# Vibely: Your feed, your vibe.
NEXATHON 2026 · Personalised recommendation engine

**Live URL:** `https://<your-app>.vercel.app` · **API health:** `/api/health`

## Stack
| Layer | Tech |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js Vercel Serverless Functions (`/api`) |
| Database | Upstash Redis (in-memory fallback if not configured) |
| Video data | Pixabay API, with `data/posts.js` as backup |
| Deploy | Vercel |

## Run locally
```bash
npm install
cp .env.example .env.local     # optional: add keys (works without them)
npm run dev                    # http://localhost:5173, API runs inside Vite too
npm test                       # 13 tests: ranking + API edge cases
```

## Deploy (Vercel)
1. Push to GitHub → vercel.com → **Add New → Project** → import (Vite is auto-detected).
2. Project → **Storage → Upstash (Redis) → Create & Connect** (adds the Redis env vars).
3. Project → **Settings → Environment Variables** → add `PIXABAY_API_KEY` (free key from pixabay.com/api/docs).
4. **Redeploy.** Check `/api/health` → `"storage":"upstash","pixabay":true`.

Accepted env names: `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` or `KV_REST_API_URL`/`KV_REST_API_TOKEN`.

## How a new user's feed evolves
| Stage | When | Feed |
|---|---|---|
| 🧊 Discovery | 0 actions | Pure mix: 1 video per topic in every 10, shuffled per user |
| 📈 Learning | 1–4 likes/skips | Blend: mix + personal, personal weight = actions / 5 |
| 🎯 Personalised | 5+ | Personal ranking + 1 exploration video every 5 |

Picking interests at sign-up is optional (counts as a head start).

## Ranking
```
personal = 5·interest + 2·recency + 1·popularity + 3·trending − 4·seen
mix      = 2·recency + 2·popularity + 3·trending + 2·shuffle − 4·seen
score    = α·personal + (1−α)·mix          α = 0 (new) → 1 (known user)
```
- **interest:** per-topic weight, **decays with a 30-min half-life** (each topic has its own timestamp), normalised to −1..1
- **signals:** like +1.0 · watched 80%+ +0.5 · viewed +0.2 · skip −0.5
- **trending:** real likes from **all users** (10-min buckets, last ~30 min) + manual boosts
- **diversity:** max 3 per topic in every 10 (new users: max 1), no same topic back-to-back
- **exploration:** every 5th slot shows a topic the user hasn't tried
- **explainable:** each item returns a plain-English `reason`, `chips`, score `parts` and compact `reasonTags` like `food +4.2`

## API
| Endpoint | Input | Output / errors |
|---|---|---|
| `GET /api/health` | – | `{status, storage, pixabay}` |
| `POST /api/auth/register` | `{username, password}` | `{userId}` · 400, 409 |
| `POST /api/auth/login` | `{username, password}` | `{userId}` · 400, 401 |
| `GET /api/user/:id` | – | profile, liked videos, activity · 404 |
| `PUT /api/user/:id` | `{interests:[...]}` | profile · 400 |
| `DELETE /api/user/:id` | – | reset activity |
| `GET /api/feed/:id?limit=10&exclude=a,b` | – | ranked items + reasons · 404 |
| `POST /api/interact` | `{userId, postId, action}` (like, skip, view, view_full) | updated interests + stage · 400, 404 |
| `GET /api/trending` | – | `{combined, live, boosts}` |
| `POST /api/trending` | `{topic, minutes}` (0 removes) | trending · 400 |
| `DELETE /api/trending` | – | clears boosts |
| `GET /api/posts?topic=food` | – | all cached posts |

## Edge cases handled
Bad/empty JSON → 400 · duplicate username → 409 · wrong password and unknown user give the same 401 ·
unknown user → 404 · bad action / unknown post → 400 / 404 · wrong method → 405 · limit clamped 1–50 ·
Pixabay down / rate-limited / no key → backup set · Redis missing → in-memory · broken video → preview image ·
duplicate likes ignored · new user never gets an empty feed. No stack traces leak.

## Demo script (2 min)
1. Create an account → **Skip** interests → "Discovering you", mixed feed.
2. Like 2–3 videos of one topic (double-tap or ♡) → green banner shows the interest change; stage → "Learning you".
3. Press **Show now ↻** → that topic moves up, with "Because you liked 3 Food videos" on each.
4. Open **Why** → score breakdown. Left panel: taste profile, liked videos, activity.
5. **Trending → Make Animals trend** → animals appear, but max 3 in 10.
6. Log in as a second user → different feed, and live trending reflects the first user's likes.

## Credits
Videos from [Pixabay](https://pixabay.com) (Pixabay Content License). Pixabay asks that videos are not
permanently hotlinked; this demo streams them from their CDN and caches metadata for 24h only.
