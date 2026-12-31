import { timingSafeEqual } from "node:crypto";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getTelegramConfig, isAuthorizedTelegramUser } from "@/lib/telegram/config";
import { answerCallbackQuery } from "@/lib/telegram/client";
import { handleTelegramUpdate } from "@/lib/telegram/commands";
import type { TgUpdate } from "@/lib/telegram/types";

/**
 * POST /api/telegram/webhook — Telegram owner control-center webhook.
 *
 * Security chain (every step fails closed):
 * 1. The `X-Telegram-Bot-Api-Secret-Token` header must match
 *    TELEGRAM_WEBHOOK_SECRET (constant-time compare). Missing config → 503,
 *    mismatch → 401. Nothing is processed before this passes.
 * 2. Duplicate deliveries are claimed atomically in
 *    telegram_processed_updates (update_id PK) — replays are dropped.
 * 3. Only TELEGRAM_ALLOWED_USER_IDS (numeric IDs, never usernames) may use
 *    the bot, and only in a private chat with themselves. Everyone else is
 *    silently ignored (except a polite callback toast).
 *
 * Returns 200 for handled/ignored updates so Telegram doesn't retry
 * poison messages; 503 only when the service itself is unconfigured or
 * the idempotency store is unreachable (safe to retry later).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function secretMatches(provided: string | null, expected: string | null): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const cfg = getTelegramConfig();
  if (!cfg.token || !cfg.webhookSecret) {
    return Response.json({ ok: false, error: "telegram_not_configured" }, { status: 503 });
  }
  if (!secretMatches(req.headers.get("x-telegram-bot-api-secret-token"), cfg.webhookSecret)) {
    return Response.json({ ok: false, error: "invalid_webhook_secret" }, { status: 401 });
  }

  const priv = getPrivilegedSupabaseClient();
  if (!priv) {
    return Response.json({ ok: false, error: "database_not_configured" }, { status: 503 });
  }

  let update: TgUpdate;
  try {
    update = (await req.json()) as TgUpdate;
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!update || typeof update.update_id !== "number" || !Number.isFinite(update.update_id)) {
    return Response.json({ ok: false, error: "invalid_update" }, { status: 400 });
  }

  // Idempotency claim — the PK makes concurrent duplicate deliveries safe.
  const { error: claimError } = await priv.from("telegram_processed_updates").insert({ update_id: update.update_id });
  if (claimError) {
    if (claimError.code === "23505") {
      return Response.json({ ok: true, duplicate: true });
    }
    return Response.json({ ok: false, error: "idempotency_store_unavailable" }, { status: 503 });
  }

  const message = update.message;
  const callback = update.callback_query;
  const actorId = message?.from?.id ?? callback?.from?.id;
  const chat = message?.chat ?? callback?.message?.chat;
  if (actorId === undefined || !chat) {
    return Response.json({ ok: true, ignored: true });
  }
  const isPrivateWithSelf = chat.type === "private" && chat.id === actorId;
  if (!isAuthorizedTelegramUser(actorId) || !isPrivateWithSelf) {
    if (callback) await answerCallbackQuery(callback.id, "Not authorized.");
    return Response.json({ ok: true, ignored: true });
  }

  try {
    await handleTelegramUpdate(priv, update);
  } catch {
    // Never leak internals; the update is already claimed so Telegram
    // will not redeliver and duplicate any partial work.
    console.error("[ManagedByLuna] telegram webhook handler failed", { updateId: update.update_id });
  }
  return Response.json({ ok: true });
}
