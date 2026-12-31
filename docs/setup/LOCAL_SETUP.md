# Local Setup — Managed By Luna

Run every command below from the **repository root** (the folder containing `package.json`) in your terminal.

## 1. Prerequisites

- **Node.js 22** (see `.nvmrc`). With nvm: `nvm use` (or `nvm install 22` first).
- npm (comes with Node).

## 2. Install dependencies

```bash
npm ci --legacy-peer-deps
```

> Why `--legacy-peer-deps`? The OpenAI SDK declares an *optional* peer on zod v3 while this app uses zod v4 directly. The flag is needed for a reproducible install; runtime behaviour is verified by typecheck/build. Use the same flag in every fresh install (local, CI, Docker, Vercel install command).

## 3. Configure environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` in your editor and fill in at least the three core values (exact dashboard locations in [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md); AI/Telegram values in their guides):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only secret)

Then verify — this prints variable **names only, never values**:

```bash
npm run validate:env
```

Core variables must show `✓ SET`. Optional integrations (OpenAI, Telegram) report their own status.

## 4. Run the site

```bash
npm run dev
```

Open http://localhost:3000.

Honest local behaviour without full configuration:

- Without Supabase env vars, the **development** server renders local seed content (`src/data/*`) with a console warning. Production without Supabase renders empty content — never silent stale data.
- Without `OPENAI_API_KEY` (or with the assistant paused in Admin → AI Manager), Luna AI shows an honest “unavailable” panel with WhatsApp/call/email — no fake replies.
- The Telegram webhook rejects requests until its full env trio is set (see [`TELEGRAM_SETUP.md`](./TELEGRAM_SETUP.md)).

## 5. Everyday commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (after `build`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Strict TypeScript check |
| `npm run validate:env` | Check env var presence (no values printed) |

## 6. Local troubleshooting

- **Env changes not picked up:** restart `npm run dev`. For production builds, `NEXT_PUBLIC_*` values are baked in at build time — rebuild after changing them.
- **Port 3000 already in use:** stop the other process, or run `PORT=3001 npm run dev`.
- **Pages 500 after a production build:** the dev server's `.next` cache was overwritten by `next build`. Restart `npm run dev`.
- **`/admin` redirects to login:** normal when logged out, and also when Supabase/admin profile isn't set up yet (see `SUPABASE_SETUP.md` §5–6).
- **AI chat says unavailable:** check `npm run validate:env`, Admin → AI Manager status cards, and `docs/setup/OPENAI_SETUP.md`.
