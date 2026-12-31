import "server-only";
import { createHash, createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Shared server-side helpers for the DB-backed atomic rate limiters
 * (consume_enquiry_rate_limit, consume_ai_rate_limit). Identifiers are
 * always SHA-256 hashed before storage — raw IPs/visitor ids never land
 * in the database.
 */
export function hashIdentifier(value: string): string {
  // Optional server-only HMAC secret (RATE_LIMIT_HMAC_SECRET) makes stored
  // hashes unlinkable to raw IPs/visitor IDs even if the attempts table
  // leaks. Falls back to plain SHA-256 when unset (hash length stays 64,
  // which the DB check constraint requires).
  const secret = process.env.RATE_LIMIT_HMAC_SECRET?.trim();
  if (secret) return createHmac("sha256", secret).update(value).digest("hex");
  return createHash("sha256").update(value).digest("hex");
}

export function clientIpFromHeaders(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") || "unknown";
}

type RateRpc = "consume_enquiry_rate_limit" | "consume_ai_rate_limit";

/**
 * Returns true when the attempt is allowed. Throws on infrastructure
 * errors so callers can fail closed (503) rather than fail open.
 */
export async function consumeRateLimit(
  client: SupabaseClient,
  rpc: RateRpc,
  hashedId: string,
  minuteLimit: number,
  hourLimit: number,
): Promise<boolean> {
  const key = rpc === "consume_enquiry_rate_limit" ? "p_ip_hash" : "p_visitor_hash";
  const { data, error } = await client.rpc(rpc, {
    [key]: hashedId,
    p_minute_limit: minuteLimit,
    p_hour_limit: hourLimit,
  } as Record<string, string | number>);
  if (error) throw new Error(`rate_limit_rpc_failed:${error.code ?? "unknown"}`);
  return data === true;
}

/* ------------------------------------------------------------------ */
/* Composite Luna AI protection (Phase 4 hardening)                    */
/*                                                                     */
/* Three independent DB-atomic keys, checked in order:                 */
/* 1. Identity hash (web visitor id / telegram user id). The web       */
/*    visitor id is client-controlled, so it is NEVER the only key.    */
/* 2. Client-IP hash from trusted proxy headers — rotating visitor     */
/*    ids cannot bypass this. Skipped only when no IP is observable.   */
/* 3. Global daily budget (all channels) — bounds total OpenAI spend   */
/*    even if every per-identity limiter is circumvented. Consumed     */
/*    LAST so locally-rejected requests never burn global budget.      */
/* Throws on infrastructure failure; callers fail closed (503).        */
/* ------------------------------------------------------------------ */

const AI_MINUTE_LIMIT = 10;
const AI_HOUR_LIMIT = 120;

export type AiRateCheckResult =
  | { allowed: true }
  | { allowed: false; reason: "identity" | "ip" | "global" };

function globalDailyCap(): number {
  const raw = Number.parseInt(process.env.AI_GLOBAL_DAILY_LIMIT ?? "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 1000;
}

export interface AiRateCheckInput {
  /** Trusted client IP (platform/proxy headers), or null/"unknown" if absent. */
  ip: string | null;
  /** Web visitor id or `telegram:<numeric id>` identity string. */
  identity: string;
  /** Consume the global daily budget (only on generation paths). */
  countGlobal?: boolean;
}

export async function checkAiRateLimits(
  client: SupabaseClient,
  input: AiRateCheckInput,
): Promise<AiRateCheckResult> {
  const identityOk = await consumeRateLimit(
    client,
    "consume_ai_rate_limit",
    hashIdentifier(input.identity),
    AI_MINUTE_LIMIT,
    AI_HOUR_LIMIT,
  );
  if (!identityOk) return { allowed: false, reason: "identity" };

  if (input.ip && input.ip !== "unknown") {
    const ipOk = await consumeRateLimit(
      client,
      "consume_ai_rate_limit",
      hashIdentifier(`ip:${input.ip}`),
      AI_MINUTE_LIMIT,
      AI_HOUR_LIMIT,
    );
    if (!ipOk) return { allowed: false, reason: "ip" };
  }

  if (input.countGlobal) {
    const { data, error } = await client.rpc("consume_ai_global_budget", {
      p_daily_cap: globalDailyCap(),
    });
    if (error) throw new Error(`global_budget_rpc_failed:${error.code ?? "unknown"}`);
    if (data !== true) return { allowed: false, reason: "global" };
  }

  return { allowed: true };
}
