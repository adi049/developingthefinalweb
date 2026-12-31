import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/admin/validation";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { notifyOwners } from "@/lib/telegram/notify";

/**
 * Public enquiry submission endpoint.
 * - Honeypot field traps bots (convincing fake success, nothing stored).
 * - All fields re-validated server-side with zod (consent enforced).
 * - Rate limiting is DATABASE-backed and atomic (RPC
 *   `consume_enquiry_rate_limit`): 5/min and 30/hour per hashed client IP.
 *   The RPC also performs opportunistic cleanup of expired attempts.
 * - Writes go through the SERVER-ONLY privileged client
 *   (`SUPABASE_SERVICE_ROLE_KEY`). Anonymous roles have NO direct INSERT
 *   access to `public.inquiries` (migration 20260101000003). The admin
 *   dashboard keeps using authenticated sessions + RLS.
 * - Supabase not configured → honest 503 with guidance (never fake success).
 * - Logs never contain payloads, emails, raw IPs or secrets — only an
 *   opaque request id, event name and coarse outcome/error code.
 */

const MINUTE_LIMIT = 5;
const HOUR_LIMIT = 30;

function logEnquiryEvent(requestId: string, event: string, fields: Record<string, string | number | boolean> = {}) {
  console.info("[ManagedByLuna] enquiry", { requestId, event, ...fields });
}

function logEnquiryError(requestId: string, event: string, code?: string | null) {
  console.error("[ManagedByLuna] enquiry", { requestId, event, outcome: "error", code: code ?? "unknown" });
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export async function POST(req: Request) {
  const requestId = randomUUID();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    logEnquiryError(requestId, "invalid_json");
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot first: bots that fill the invisible field get a convincing
  // fake success (and nothing is stored) regardless of other field validity.
  if (
    body &&
    typeof body === "object" &&
    "website" in body &&
    String((body as { website?: unknown }).website ?? "") !== ""
  ) {
    logEnquiryEvent(requestId, "honeypot_tripped");
    return NextResponse.json({
      ok: true,
      reference: "LUNA-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
    });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    logEnquiryEvent(requestId, "validation_failed", {
      issueCount: parsed.error.issues.length,
      firstField: parsed.error.issues[0]?.path.join(".") ?? "unknown",
    });
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: first?.message ?? "Please check the form and try again.",
        issues: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      },
      { status: 422 },
    );
  }

  const data = parsed.data;

  // Server-only privileged client. If the service-role secret (or the
  // Supabase URL) is not configured on the server, fail honestly — never
  // fall back to the anon key and never pretend the enquiry was saved.
  const client = getPrivilegedSupabaseClient();
  if (!client) {
    logEnquiryError(requestId, "privileged_client_unavailable", "not_configured");
    return NextResponse.json(
      {
        ok: false,
        error:
          "The enquiry inbox is not connected yet. Please reach us on WhatsApp, phone or email — nothing was submitted.",
      },
      { status: 503 },
    );
  }

  // Atomic, database-backed rate limiting (also cleans up expired attempts).
  const ipHash = hashIp(clientIp(req));
  const { data: allowed, error: rateError } = await client.rpc("consume_enquiry_rate_limit", {
    p_ip_hash: ipHash,
    p_minute_limit: MINUTE_LIMIT,
    p_hour_limit: HOUR_LIMIT,
  });

  if (rateError) {
    logEnquiryError(requestId, "rate_limit_failed", rateError.code);
    return NextResponse.json(
      {
        ok: false,
        error: "Enquiry service is temporarily unavailable. Please reach us on WhatsApp, phone or email.",
      },
      { status: 503 },
    );
  }

  if (!allowed) {
    logEnquiryEvent(requestId, "rate_limited");
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions — please wait a moment and try again, or reach us on WhatsApp.",
      },
      { status: 429 },
    );
  }

  const { data: row, error } = await client
    .from("inquiries")
    .insert({
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      business_name: data.businessName || null,
      service: data.service,
      budget_range: data.budgetRange,
      description: data.description,
      preferred_contact: data.preferredContact,
      consent: true,
      status: "new",
    })
    .select("id")
    .single();

  if (error || !row) {
    logEnquiryError(requestId, "insert_failed", error?.code);
    return NextResponse.json(
      {
        ok: false,
        error: "We couldn't save your enquiry just now. Please reach us on WhatsApp, phone or email.",
      },
      { status: 500 },
    );
  }

  logEnquiryEvent(requestId, "stored", { referencePrefix: "LUNA" });

  // Best-effort Telegram owner notification. The enquiry is already saved;
  // a Telegram outage must never change this response.
  try {
    await notifyOwners(
      "enquiry",
      [
        "New website enquiry",
        `Reference: LUNA-${String(row.id).slice(0, 8).toUpperCase()}`,
        `Name: ${data.fullName}`,
        `Contact: ${data.phone} · ${data.email}`,
        `Service: ${data.service}`,
        `Budget: ${data.budgetRange}`,
        `Preferred: ${data.preferredContact}`,
        `Message: ${data.description.slice(0, 500)}`,
      ].join("\n"),
    );
  } catch {
    /* notifyOwners logs delivery attempts itself and never throws */
  }

  return NextResponse.json({ ok: true, reference: `LUNA-${String(row.id).slice(0, 8).toUpperCase()}` });
}
