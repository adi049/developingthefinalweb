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
