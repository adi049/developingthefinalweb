# Owner Guide — Managed By Luna (website, Luna AI, Telegram)

Day-to-day operation without touching source code. Configuration lives in **environment variables** (host dashboard / `.env.local`) and in **Admin → AI Manager** — never edit code to change routine settings.

## Where things live

| What | Where |
| --- | --- |
| Login link | `/admin/login` (or click the site logo 4× quickly) |
| Enquiries | Admin → Inquiries (+ instant Telegram notification) |
| Content (projects, media, gallery, blog…) | Admin sections (unchanged from Phase 2) |
| Luna AI on/off, greeting, instructions, test chat, usage, conversations, callback requests | Admin → **AI Manager** |
| Telegram bot | Your private Telegram chat with the bot (commands below) |
| Secrets (API keys etc.) | Server env vars only — never shown in the dashboard; check presence with `npm run validate:env` |

## Luna AI (website visitors)

- Visitors tap the gold Luna button (bottom-right) and chat with the assistant. It answers from **published** services/projects/FAQs, helps start an enquiry (only with the visitor's explicit consent), and can request a human callback (visible under AI Manager → Human handoff requests, and sent to Telegram).
- Pausing: AI Manager → uncheck **Enable website assistant** → Save. Visitors then see honest human contact options instead of chat.
- Wording: edit **Welcome message** / **Approved instructions** in AI Manager and Save — applies immediately, no redeploy.
- **Test responses** in AI Manager runs the real assistant safely. **API usage & failures** shows run counts, tokens, tool calls and recent failures. **Conversations** lists web chats (Telegram and test chats are separate channels).
- Luna must never invent prices, results, testimonials or guarantees. If it ever sounds like it has, note the conversation in AI Manager and tighten **Approved instructions**; hard data boundaries (published-only tools) remain in force regardless.

## Telegram bot (you only)

Open a **private** chat with your bot and try:

| Command | What it shows |
| --- | --- |
| `/start`, `/help` | Welcome + command list |
| `/status` | DB/AI/Telegram status + headline counts |
| `/leads` | Latest enquiries (`/leads clinic` searches) — new enquiries also arrive instantly as notifications |
| `/stats` | Live counts incl. today's enquiries |
| `/projects` / `/gallery` | Recent items with statuses (`/projects clinic` searches) |
| `/drafts` | Unpublished project/gallery/blog drafts |
| `/settings` | Configuration summary (no secret values) |

Natural language works too (needs `OPENAI_API_KEY`): “Show me today's website enquiries”, “How many projects are published?”, “Find my clinic website projects”, “Show unpublished gallery items”, “Create a new website project draft” (it will ask for missing title/description/category/URL, then save a **draft**).

**Publishing safety:** the bot/AI can prepare actions, but publishing or deleting anything published needs your tap on **Confirm** within 15 minutes. Expired confirmation? Just ask again — nothing changes without that tap.

## Sending media by Telegram

Send a photo or video (max 20 MB) with a caption:

```text
Title: New clinic shoot
Category: Healthcare        ← use an existing gallery category name
Description: Behind the scenes at …
```

1. It is saved as a **private draft** (never public yet). Missing parts → the bot asks; reply with `Title: … / Category: … / Description: …`.
2. **Preview** re-sends the file summary. **Edit details** reopens the questions. **Cancel** removes the draft.
3. **Publish** → tap **Confirm** on the follow-up message → media goes public and its gallery item publishes. Until then, nothing is visible on the website.
4. Files over 20 MB, or formats other than JPEG/PNG/WebP/AVIF images and MP4/WebM videos: upload via Admin → Media Library instead (supports larger/resumable uploads). If an upload fails, the bot says so honestly — retry or use the Media Library.

## Quick fixes

- **Luna AI says unavailable:** Admin → AI Manager status cards tell you which integration is missing. Most often: `OPENAI_API_KEY` unset, or migration `0004` not applied (see `docs/setup/SUPABASE_SETUP.md`, `OPENAI_SETUP.md`).
- **Bot doesn't reply:** confirm you're using your authorized account in a **private** chat; check `getWebhookInfo` and the env trio (see `docs/setup/TELEGRAM_SETUP.md` §7). Slash commands work even without OpenAI.
- **Enquiry arrived but no Telegram ping:** the enquiry is safely stored regardless; check Admin → Inquiries. Notification delivery is logged server-side (`telegram_notification_logs`).
- **Keys must rotate** if ever exposed: Supabase service-role reset, OpenAI key revoke/recreate, BotFather `/revoke` for the bot token, new webhook secret + re-register webhook. Details in `docs/security/SECURITY.md`.
