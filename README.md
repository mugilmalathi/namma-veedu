# Namma Veedu 🏠

**Innaiku enna saapadu?** A home meal-planning app: the Admin posts day-wise
breakfast / lunch / snack / dinner, members view meals and send suggestions,
and the Admin assigns "Vangittu Vaa" grocery items to a specific member who
replies *Vaangittu varen* / *Late aagum, neeye vaangu* / *Veetlaye irukku*.

Built for Mugil. Phase 1 scope is complete in this repo.

## Launch decision: ALL FREE (2026-12-31)

| Piece | Free choice | Notes |
|---|---|---|
| Frontend | **Vercel Hobby (free)** | Free `something.vercel.app` domain for now |
| Backend | **Render free web service** | `render.yaml` blueprint included; sleeps when idle (see below) |
| Database / Auth / Storage | **Supabase free plan** | Pauses when idle for a long stretch (see below) |
| Login | **Google Auth only** (Supabase Google provider) | No phone OTP, no SMS provider, no per-login cost |
| SSL | Automatic | Free on both Vercel and Render |
| Custom domain | **Later** | Mugil will buy and tell us; nothing configured now |

**Free-tier caveats (know before launch):**
- **Render free** sleeps after ~15 minutes without traffic. The first
  request after that takes roughly 30–60 seconds to wake the API. The app
  will feel slow on that first open, then normal.
- **Supabase free** projects pause after about a week of inactivity and must
  be resumed from the dashboard (data is kept). Regular use avoids this.
- Vercel Hobby is for personal/non-commercial use; revisit if the app grows
  into a business.

**Paid later, only if traffic grows** (figures discussed 2026-12-31):
MSG91 OTP ₹0.25 + GST per SMS if phone login returns · Railway $5/month ·
Supabase Pro $25/month · Vercel Pro $20/month.

## Architecture

```
namma-veedu-web/
├── apps/
│   ├── web/    Next.js 15 (React + TypeScript) PWA, Tailwind CSS
│   └── api/    NestJS 11 (Node + TypeScript) REST API, Prisma ORM
├── render.yaml          Render Blueprint (free API service)
├── docker-compose.yml   Local PostgreSQL 16
└── package.json         npm workspaces root
```

### Locked product rules (enforced server-side, not just in UI)

- **Admin** creates the home, edits meals, accepts/declines suggestions,
  manages members and the invite code, adds grocery items.
- **Member** views meals, sends suggestions (Suggest is Member-only),
  replies to grocery items assigned to them.
- **Grocery assignment:** Admin adds an item and picks who buys it. Only that
  member sees/reacts to it; Admin sees everything with status. No tick radio:
  *Vaangittu varen* → **Vaangiten** button → bought; *Veetlaye irukku* → Done
  + Undo; *Late aagum* → reassigned to Admin.
- **Login vs invite code:** Google login says who you are; the invite
  code/link says which home you join, first time only. Returning accounts go
  straight to profile/home select — never Create/Join again.
- **Profile photo/avatar/name are per account.** Custom dishes can have
  uploaded photos, reused whenever the dish is picked again.
- Notifications centre (grocery assigned/reply/bought, suggestion
  received/decided, meal updated, member joined) with unread badge.

## Run locally

Prerequisites: Node 20+, Docker (for local Postgres).

```bash
# 1. Install everything
npm install

# 2. Start local PostgreSQL
npm run db:up

# 3. Env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# For a first local run without Supabase, set in BOTH files:
#   apps/api/.env        -> AUTH_DEV_MODE="true"
#   apps/web/.env.local  -> NEXT_PUBLIC_AUTH_DEV_MODE="true"
# Dev mode skips Google login and uses a fixed local identity.
# NEVER enable dev mode in production.

# 4. Database schema + seed dishes
npm run db:migrate        # applies the included 0_init migration
npm run db:seed           # 16 Tamil home dishes with ingredients/nutrition

# 5. Run API and web (two terminals)
npm run dev:api           # http://localhost:4000/api/health
npm run dev:web           # http://localhost:3000
```

Open http://localhost:3000, Get Started, Continue with Google (dev mode
logs you in directly), create a home, and you are the Admin.

## Go live free — exact checklist

### 0. Push this code to GitHub (free)
Render and Vercel both deploy from a Git repo, and this folder is not one
yet. Create a free GitHub account/repo, then in this folder:
`git init && git add . && git commit -m "Namma Veedu Phase 1"`, add the
GitHub remote, and push. (`node_modules`, `.next`, `dist`, and `.env`
files are already git-ignored — never commit real secrets.)

### 1. Supabase (free project)
1. Create a project at https://supabase.com (free plan). Pick a region near
   India (e.g. Singapore / Mumbai if offered) and save the database password.
2. **Authentication → Providers → Google:** enable it. Create a Google Cloud
   OAuth client (free) and paste its Client ID/Secret into Supabase; add the
   Supabase callback URL shown there to the Google client's redirect URIs.
   Do **not** enable the Phone provider — no SMS cost.
3. **Authentication → URL Configuration:** Site URL =
   `https://YOUR-APP.vercel.app` (fill after step 3 below) and add redirect
   URLs `http://localhost:3000/auth/callback` and
   `https://YOUR-APP.vercel.app/auth/callback`.
4. **Storage:** create three **public** buckets: `profile-photos`,
   `dish-photos`, `grocery-photos`. Add an INSERT policy for the
   `authenticated` role on each (public read is fine for these images).
5. Note from **Project Settings**: Project URL, anon public key, and the
   database connection strings (pooled port 6543 for `DATABASE_URL`,
   direct port 5432 for `DIRECT_URL`).

### 2. Render (free API service)
1. Render dashboard → **New → Blueprint** → connect this Git repo.
   `render.yaml` creates the free `namma-veedu-api` service (Singapore).
2. When prompted, fill the env vars: `DATABASE_URL`, `DIRECT_URL`,
   `SUPABASE_URL`, `CORS_ORIGIN` (your Vercel URL from step 3; use a
   placeholder first and update after), leave `SUPABASE_JWT_SECRET` empty
   unless the project uses legacy HS256 keys. `AUTH_DEV_MODE` is already
   `false` in the blueprint.
3. Deploy. Migrations run automatically on start
   (`prisma migrate deploy`). Check `https://namma-veedu-api.onrender.com/api/health`.
4. Seed dishes once from your machine against the Supabase DB:
   `DATABASE_URL=<direct-url> DIRECT_URL=<direct-url> npm run db:seed`

### 3. Vercel (free frontend)
1. Vercel → **Add New → Project** → import this repo.
2. Root Directory: `apps/web` (framework preset Next.js is auto-detected;
   `apps/web/vercel.json` is included).
3. Env vars: `NEXT_PUBLIC_API_URL=https://namma-veedu-api.onrender.com`,
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Do not set `NEXT_PUBLIC_AUTH_DEV_MODE`.
4. Deploy → you get `https://YOUR-APP.vercel.app` with free SSL.
5. Go back and set that exact URL in Supabase Site URL + redirect URLs
   (step 1.3) and Render `CORS_ORIGIN` (step 2.2), then redeploy/restart
   the Render service.

That's it — ₹0/month. First open after a quiet period will be slow while
Render wakes; that is the free-tier trade-off.

## Adding a custom domain later

When Mugil buys a domain: add it in Vercel (Project → Settings → Domains)
and follow the DNS instructions there; SSL is issued automatically. Then
update three places to the new domain: Supabase Site URL + redirect URLs,
Render `CORS_ORIGIN`, and any shared invite links. No code change needed.
The API can stay on its `onrender.com` URL or get its own subdomain later.

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| api | `DATABASE_URL` | Pooled Postgres connection (Prisma runtime) |
| api | `DIRECT_URL` | Direct Postgres connection (migrations) |
| api | `SUPABASE_URL` | JWT verification via JWKS |
| api | `SUPABASE_JWT_SECRET` | Only for legacy HS256 projects |
| api | `PORT` | API port (Render provides it) |
| api | `CORS_ORIGIN` | Comma-separated allowed web origins (Vercel URL) |
| api | `AUTH_DEV_MODE` | Local-only dev identity bypass. Never in prod |
| web | `NEXT_PUBLIC_API_URL` | Render API base URL |
| web | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| web | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| web | `NEXT_PUBLIC_AUTH_DEV_MODE` | Mirrors API dev mode, local only |

No SMS provider variables exist — Google-only login needs none. If phone
OTP returns later (MSG91), the login page comment explains exactly where
to re-add it; the API and schema already support it.

## API summary

All routes under `/api`, all require a Supabase Bearer token
(or `x-dev-user-id` header in dev mode).

- `GET /users/me` — profile + homes (drives returning-user routing)
- `PATCH /users/me` — name / avatar / profile photo (per account)
- `POST /homes` — create home (caller becomes Admin), returns invite code
- `GET /homes/invite/:code` — preview home before joining
- `POST /homes/join` — join as Member with invite code
- `GET /homes/:id` — home + members (invite code only for Admin)
- `POST /homes/:id/invite` — regenerate invite code (Admin)
- `DELETE /homes/:id/members/:userId` — remove member (Admin)
- `GET /homes/:id/dishes` · `POST /homes/:id/dishes` — system + custom dishes
- `GET /homes/:id/meals?from&to` · `PUT /homes/:id/meals` (Admin) ·
  `POST /homes/:id/meals/copy-day` (Admin) · `DELETE /homes/:id/meals/:date/:slot`
- `GET /homes/:id/grocery` — Admin: all; Member: only assigned to them
- `POST /homes/:id/grocery` — Admin adds + assigns buyer
- `POST /homes/:id/grocery/:itemId/reply` — assigned member replies
- `POST /homes/:id/grocery/:itemId/bought` — "Vaangiten"
- `POST /homes/:id/grocery/:itemId/undo` · `DELETE .../:itemId` (Admin)
- `GET/POST /homes/:id/suggestions` — create is Member-only
- `PATCH /homes/:id/suggestions/:id` — Admin decision
- `GET /notifications` · `GET /notifications/unread-count` ·
  `PATCH /notifications/:id/read` · `PATCH /notifications/read-all`

## Later phases (not built, by design)

- **Phase 2:** individual to-do + simple health tracking (private per user).
- **Phase 3:** AI dish details for unknown dishes, cached in DB; detailed
  gym plans/streaks; Web Push notifications (PWA) / FCM for a mobile app;
  phone OTP login if wanted (MSG91).
- Schema notes for these are in `apps/api/prisma/schema.prisma`.
