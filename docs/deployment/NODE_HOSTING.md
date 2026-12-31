# Deployment — Node / Docker (self-hosted alternative)

Use this path if you host on your own server/VPS instead of Vercel. The app needs a **Node.js server** (not static/shared PHP hosting): API routes, admin auth actions, Luna AI and the Telegram webhook all run server-side. Do not use a static export.

## Option A — Docker (recommended self-host path)

From the repository root:

```bash
docker build -t managed-by-luna \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://YOUR_REF.supabase.co \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY \
  --build-arg NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN \
  .
docker run -d --name managed-by-luna --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  --env-file .env.local \
  managed-by-luna
```

- Public `NEXT_PUBLIC_*` values are supplied as **build args** (baked at build time). Server secrets come from `--env-file` at runtime — keep that file only on the host, never in the repo/image history beyond your own server.
- The image runs as a non-root user, exposes port 3000, and health-checks `GET /api/health` every 30s.
- Put an HTTPS reverse proxy (your host's nginx/Caddy/Traefik) in front for the public domain — Telegram webhooks and browsers require HTTPS. Proxy to `127.0.0.1:3000` and forward `Host`, `X-Forwarded-For`, `X-Forwarded-Proto`.

## Option B — Bare Node (systemd/PM2/your process manager)

On the server, from a checkout of the repo:

```bash
nvm install 22 && nvm use 22        # or your distro's Node 22
npm ci --legacy-peer-deps
cp .env.example .env.local          # fill real values on the server only
npm run validate:env                # names only — core must be SET
npm run build
HOSTNAME=0.0.0.0 PORT=3000 npm start
```

Run it under your process manager (e.g. a systemd unit running `npm start` with `Environment=NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0`, `Restart=on-failure`), behind the same HTTPS reverse proxy as above.

Example minimal nginx server block (adapt names/paths):

```nginx
server {
    listen 443 ssl;
    server_name YOUR-DOMAIN;
    # ssl_certificate / ssl_certificate_key … (your certs)

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## After any host deployment

1. Apply Supabase migrations `0001`–`0004` first (see `../setup/SUPABASE_SETUP.md`) — the code expects those tables/policies.
2. `curl https://YOUR-DOMAIN/api/health` → `supabase: true` and integration booleans as configured.
3. Register the Telegram webhook on the public URL and run the test list in `../operations/GO_LIVE_CHECKLIST.md`.
4. Env changes: server secrets need a process restart; `NEXT_PUBLIC_*` changes need a **rebuild** (Docker: rebuild image with new build args).

## What doesn't work here

- Static/shared hosting without a long-running Node process (no server APIs/auth/webhooks).
- Claiming support on a specific shared plan without verifying Node support, env-var UI, and HTTPS — verify your plan first.
