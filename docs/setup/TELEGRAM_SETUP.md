# Telegram Setup — Owner Control Center Bot

The bot is a **private control center** for the studio owner(s): status/leads/stats commands, natural-language management chat, confirmation-gated publishing, media draft uploads, and instant enquiry notifications. It is configured entirely by server environment variables — no source edits.

## 1. Create the bot with BotFather

1. In Telegram, open **@BotFather** → `/newbot`.
2. Choose a display name (e.g. “Managed By Luna Control”) and a username ending in `bot`.
3. BotFather returns a **bot token**. Treat it like a password: server env only, never commit it, never paste it into the admin dashboard or chat.

Set it locally in `.env.local` and in your host's server env settings:

```ini
TELEGRAM_BOT_TOKEN=123456789:AA...
```

## 2. Find your numeric owner ID(s)

Authorization is by **numeric user ID only — never username**.

1. Message **@userinfobot** (or any bot that echoes your ID) and note the number, e.g. `123456789`.
2. Set it (comma-separated if several owners):

```ini
TELEGRAM_ALLOWED_USER_IDS=123456789
```

Anyone not listed receives no service at all, even if they know the bot's username. Admin commands additionally require a **private chat** with the bot (group chats are ignored).

## 3. Generate the webhook secret and set all three variables

```bash
openssl rand -hex 32   # copy the output — this is your webhook secret
```

```ini
TELEGRAM_WEBHOOK_SECRET=<that value>
TELEGRAM_ALLOWED_USER_IDS=123456789
```

The webhook fails closed (503) until token + secret + allowed IDs are all present.

## 4. Deploy first, then register the webhook

Telegram must reach a public HTTPS URL, so deploy the site before registering (production host or a temporary HTTPS tunnel for testing — treat tunnel URLs as secrets).

From the **repository root**, load the token into your shell session (so it isn't typed into commands/history), then register:

```bash
export TELEGRAM_BOT_TOKEN=...        # paste the token value once, in this terminal only
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d url=https://YOUR-DOMAIN/api/telegram/webhook \
  -d secret_token=$TELEGRAM_WEBHOOK_SECRET \
  -d allowed_updates='["message","callback_query"]'
```

(Export `TELEGRAM_WEBHOOK_SECRET` the same way first, or substitute its value.) Then verify:

```bash
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/getWebhookInfo"
```

`url` must show your endpoint and `pending_update_count` should drain. To move/change the webhook later, simply call `setWebhook` again with the new URL/secret. To remove it: `…/deleteWebhook`.

## 5. First tests (from your allowed account, in a private chat)

- `/start` → welcome + command list.
- `/status`, `/leads`, `/stats`, `/projects`, `/gallery`, `/drafts`, `/settings` → real database answers.
- Natural language: “Show me today's website enquiries”, “How many projects are published?”, “Find my clinic website projects”.
- From a **different** Telegram account: no reply at all (silently ignored by design).
- Wrong-secret probe (any terminal): `curl -i -X POST https://YOUR-DOMAIN/api/telegram/webhook -d '{}'` → `401` (missing/invalid secret header).
- Duplicate deliveries are dropped automatically (`telegram_processed_updates` claims each `update_id` once).

## 6. What the bot can do

- **Commands:** `/start /help /status /leads /stats /projects /gallery /drafts /settings` (leads/projects/gallery accept a search word, e.g. `/projects clinic`).
- **Natural-language AI** (when `OPENAI_API_KEY` is set): reads operational data through authorized admin tools, creates **drafts** (e.g. a new project draft from collected title/description/category/URL), and prepares publishing/deletion requests — but **never publishes directly**. Every publish/delete needs your tap on the **Confirm** button within 15 minutes (expiring, single-use token).
- **Notifications:** new website enquiries, Luna AI callback requests, and media-workflow outcomes are pushed to all authorized IDs. A Telegram outage never blocks or fails a website enquiry (delivery is logged in `telegram_notification_logs`).
- **Media uploads:** send a photo/video (≤ 20 MB — Telegram's bot download limit) with a caption:

  ```
  Title: Studio behind-the-scenes
  Category: <gallery category name>
  Description: Short caption …
  ```

  The file is stored as a **private draft**; missing caption parts are requested back. Use **Preview / Edit details / Publish / Cancel**. Publish sends a Confirm button; only then does the media go public and its gallery item publish. Larger files: use the admin Media Library uploader instead. Failed uploads are reported as failed — never as success.

## 7. Troubleshooting

- **Bot doesn't reply:** check all three env vars are set **on the server that serves the webhook** (restart/redeploy after changes), `getWebhookInfo` URL is correct, your ID is numeric in `TELEGRAM_ALLOWED_USER_IDS`, you're in a **private** chat, and migration `0004` is applied (the webhook needs its idempotency table).
- **401 from webhook probes with no header:** expected — the secret header is mandatory.
- **“AI isn't connected” replies:** slash commands still work; set `OPENAI_API_KEY` to enable natural-language chat (see `OPENAI_SETUP.md`).
- **Secret/token rotation:** BotFather `/revoke` issues a new token (update env + re-register webhook). Rotate the webhook secret by generating a new one, updating env, and calling `setWebhook` with the new `secret_token`.
