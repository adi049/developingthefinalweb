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
 * 2. Every update must win an atomic claim in telegram_processed_updates
 *    (claim_telegram_update RPC): first delivery inserts a `processing`
 *    row with an expiring lease; concurrent duplicates get `in_progress`;
 *    finished ones get `completed`. Nothing is processed without a claim.
 * 3. Only TELEGRAM_ALLOWED_USER_IDS (numeric IDs, never usernames) may use
 *    the bot, and only in a private chat with themselves. Everyone else is
 *    silently ignored (except a polite callback toast) — the claim is then
 *    completed immediately so the update is never reprocessed.
 *
 * Reliability semantics (Phase 4):
 * - Handler success → complete_telegram_update → 200.
 * - Handler exception → fail_telegram_update (error recorded) → 503, so
 *   Telegram retries with backoff. The claim allows bounded reclaim
 *   (max 5 attempts): transient failures recover, poison updates end as
 *   `exhausted` and are dropped with 200 instead of looping forever.
 * - A crashed worker leaves a `processing` row whose lease expires; the
 *   next redelivery reclaims it. Side effects stay safe because publishing
 *   flows are confirmation-gated and single-use (confirmations.ts).
 * - 503 is also returned when the service is unconfigured or the
 *   idempotency store is unreachable (safe for Telegram to retry later).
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

  // Atomic claim with expiring lease (migration 0006). Only the claim
  // winner processes the update; everyone else acknowledges-and-drops.
  const { data: claim, error: claimError } = await priv.rpc("claim_telegram_update", {
    p_update_id: update.update_id,
    p_lease_seconds: 120,
    p_max_attempts: 5,
  });
  if (claimError) {
    // Includes "migration 0006 not applied yet" — fail closed, retry later.
    return Response.json({ ok: false, error: "idempotency_store_unavailable" }, { status: 503 });
  }
  if (claim !== "claimed") {
    // completed | in_progress | exhausted — already handled, being handled
    // by a live worker, or permanently failed after max attempts.
    return Response.json({ ok: true, duplicate: true });
  }

  const completeClaim = async (): Promise<void> => {
    const { error } = await priv.rpc("complete_telegram_update", { p_update_id: update.update_id });
    if (error) {
      // Work already succeeded; only bookkeeping failed. The row stays
      // `processing` until its lease expires, then becomes reclaimable —
      // harmless, and logged loudly for operators.
      console.error("[ManagedByLuna] telegram complete-claim failed", { updateId: update.update_id });
    }
  };

  const message = update.message;
  const callback = update.callback_query;
  const actorId = message?.from?.id ?? callback?.from?.id;
  const chat = message?.chat ?? callback?.message?.chat;
  if (actorId === undefined || !chat) {
    await completeClaim();
    return Response.json({ ok: true, ignored: true });
  }
  const isPrivateWithSelf = chat.type === "private" && chat.id === actorId;
  if (!isAuthorizedTelegramUser(actorId) || !isPrivateWithSelf) {
    if (callback) await answerCallbackQuery(callback.id, "Not authorized.").catch(() => undefined);
    await completeClaim();
    return Response.json({ ok: true, ignored: true });
  }

  try {
    await handleTelegramUpdate(priv, update);
  } catch {
    // Record the failure (error class only — never payloads or internals)
    // and return 503 so Telegram retries. Bounded by the claim's attempt
    // cap; publishing side effects are confirmation-gated + single-use.
    console.error("[ManagedByLuna] telegram webhook handler failed", { updateId: update.update_id });
    const { error: failError } = await priv.rpc("fail_telegram_update", {
      p_update_id: update.update_id,
      p_error: "handler_error",
    });
    if (failError) {
      console.error("[ManagedByLuna] telegram fail-claim failed", { updateId: update.update_id });
    }
    return Response.json({ ok: false, error: "handler_error" }, { status: 503 });
  }

  await completeClaim();
  return Response.json({ ok: true });
}
