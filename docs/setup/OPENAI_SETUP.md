# OpenAI Setup — Luna AI Assistant

Luna AI runs **server-side only** through the official OpenAI SDK (Responses API + function calling). The browser only ever talks to this app's `/api/ai/*` routes. No key is ever sent to the browser or shown in the dashboard.

## 1. Create the API key

1. Sign in at [platform.openai.com](https://platform.openai.com).
2. **API keys → Create new secret key.** Copy it immediately (it is shown once).
3. Make sure your OpenAI account/project has billing/quota available — chat calls fail honestly (unavailable state) when quota is exhausted.

## 2. Set the environment variables (server only)

In `.env.local` locally, and in your host's **server** environment settings in production:

```ini
OPENAI_API_KEY=sk-...            # required for Luna AI to answer at all
OPENAI_MODEL=gpt-4o-mini         # optional — this is the default if unset
```

- `OPENAI_MODEL` accepts any chat-capable model name your account can use. Cheaper/faster models (e.g. the `*-mini` family) are a good default for website chat; a stronger model may answer more richly at higher cost. Changing it takes effect on the next server restart/redeploy (local: restart `npm run dev`).
- Verify presence without printing values: `npm run validate:env`.

## 3. Make sure the database side is ready

Luna AI persists conversations and usage in Supabase, so migration `0004` must be applied and `SUPABASE_SERVICE_ROLE_KEY` set (see [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md)). Without them the chat honestly reports unavailable.

## 4. Enable and tune (no code changes)

Admin → **AI Manager**:

- **Enable website assistant** — on by default once migration 0004 is applied; pause it any time and visitors see human contact options instead.
- **Welcome message** — the first assistant bubble (default: “Hi, welcome to Managed By Luna. I'm Luna AI. What are you looking to build, improve or automate?”).
- **Approved instructions** — extra owner guidance (tone, suggestions). It cannot unlock private data or invent offers.
- **Test responses** — runs the real public assistant from the dashboard; check the reply, then review **API usage & failures**, **Conversations**, and **Human handoff requests** in the same page.

Settings save to the `ai_settings` table and apply immediately — no redeploy.

## 5. Test the website chat

1. `npm run dev`, open http://localhost:3000, tap the gold Luna launcher (bottom-right).
2. Ask: “What services do you offer?”, “Show me recent portfolio work”, “How do I start a project?”.
   - Answers must come from **published** services/projects/FAQs only. Luna never invents prices, results, testimonials or guarantees; it says so when it does not know.
3. Try a project enquiry through chat: Luna collects details and asks for explicit consent before saving; you should receive a `LUNA-…` reference, the enquiry appears in Admin → Inquiries, and (if Telegram is configured) a notification arrives.
4. Ask for a human: the callback form saves a handoff request (Admin → AI Manager → Human handoff requests).
5. Failure honesty check (local): remove `OPENAI_API_KEY` from `.env.local`, restart `npm run dev` — the panel must show the unavailable state with WhatsApp/call/email, never a fake reply.

## 6. How usage and safety behave

- **Tools, not raw SQL:** the model can only call the fixed, server-validated tools (`search_services`, `search_portfolio`, `get_faqs`, `create_enquiry`, …). Public tools read published content only; enquiry creation requires explicit consent and re-validation.
- **Max 5 tool calls** per visitor request; hard timeouts; database-backed rate limiting (10/min, 120/hour per visitor) so a busy page can't drain quota.
- **Monitoring:** every run is logged in `ai_usage_logs` (source, model, tokens, tool calls, latency, success/error) and visible in Admin → AI Manager. Conversations are stored in `chat_messages` (admin-only RLS) — treat them as business records.
- **Languages:** Luna answers in English and follows conversational Hinglish when the visitor writes Hinglish.

## 7. Troubleshooting

- **“Assistant unavailable” in chat:** check `npm run validate:env` output, Admin → AI Manager status cards, migration 0004 applied, and OpenAI billing/quota.
- **“Rate limited”:** the visitor hit 10/min or 120/hour (per hashed visitor id). Wait a minute.
- **Model errors after changing `OPENAI_MODEL`:** the name may not exist/be enabled on your account. Revert to `gpt-4o-mini` and restart.
- **Replies sound off-brand:** adjust **Approved instructions** in AI Manager; do not edit source prompts for routine tuning.
