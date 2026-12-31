import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { consumeRateLimit, hashIdentifier } from "@/lib/security/rate-limit";

/**
 * POST /api/ai/handoff — visitor asks for a human callback.
 * Stores the request and notifies the owner on Telegram (best effort).
 * Honeypot-first like the enquiry endpoint.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  visitorId: z.string().trim().min(8).max(128),
  sessionId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(3).max(200),
  message: z.string().trim().max(2000).optional().default(""),
  website: z.string().max(0).optional().default(""),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot first — convincing fake success, nothing stored.
  if (body && typeof body === "object" && "website" in body && String((body as { website?: unknown }).website ?? "") !== "") {
    return Response.json({ ok: true, reference: `HANDOFF-${randomUUID().slice(0, 8).toUpperCase()}` });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Please add your name and a reachable contact." },
      { status: 422 },
    );
  }
  const { visitorId, sessionId, name, contact, message } = parsed.data;

  const priv = getPrivilegedSupabaseClient();
  if (!priv) {
    return Response.json(
      { ok: false, error: "The callback inbox is not connected yet. Please reach us on WhatsApp, phone or email." },
      { status: 503 },
    );
  }

  try {
    const allowed = await consumeRateLimit(priv, "consume_ai_rate_limit", hashIdentifier(`handoff:${visitorId}`), 5, 30);
    if (!allowed) {
      return Response.json({ ok: false, error: "Too many requests — please wait a moment, or contact us directly." }, { status: 429 });
    }
  } catch {
    return Response.json({ ok: false, error: "Callback service is temporarily unavailable. Please reach us on WhatsApp, phone or email." }, { status: 503 });
  }

  const { data: row, error } = await priv
    .from("human_handoff_requests")
    .insert({ session_id: sessionId ?? null, name, contact, message })
    .select("id")
    .single();
  if (error || !row) {
    return Response.json({ ok: false, error: "We couldn't save your callback request just now. Please reach us on WhatsApp, phone or email." }, { status: 500 });
  }

  try {
    const { notifyOwners } = await import("@/lib/telegram/notify");
    await notifyOwners(
      "handoff",
      ["Human callback requested via Luna AI", `Name: ${name}`, `Contact: ${contact}`, message ? `Message: ${message.slice(0, 400)}` : ""].filter(Boolean).join("\n"),
    );
  } catch {
    /* logged inside notifyOwners */
  }

  return Response.json({ ok: true, reference: `HANDOFF-${String(row.id).slice(0, 8).toUpperCase()}` });
}
