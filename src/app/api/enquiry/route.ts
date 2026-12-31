import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/admin/validation";
import { getPublicSupabaseClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Public enquiry submission endpoint (brief §9).
 * - Server-side zod validation (email/phone/consent enforced again here)
 * - Honeypot field + per-IP in-memory rate limit (5/min, 30/hour)
 * - Inserts via the ANON key under an INSERT-only RLS policy: anonymous
 *   visitors can create new enquiries but can never read/modify existing ones.
 * - Supabase not configured → honest 503 with guidance (never fake success).
 */

const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (recent.length > 5) return true;
  const hour = recent.filter((t) => now - t < 3_600_000);
  return hour.length > 30;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot first: bots that fill the invisible field get a convincing
  // fake success (and nothing is stored) regardless of other field validity.
  if (body && typeof body === "object" && "website" in body && String((body as { website?: unknown }).website ?? "") !== "") {
    return NextResponse.json({ ok: true, reference: "LUNA-" + Math.random().toString(36).slice(2, 8).toUpperCase() });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, error: first?.message ?? "Please check the form and try again.", issues: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })) },
      { status: 422 },
    );
  }

  const data = parsed.data;

  const ip = clientIp(req);
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many submissions — please wait a moment and try again, or reach us on WhatsApp." }, { status: 429 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "The enquiry inbox is not connected yet. Please reach us on WhatsApp, phone or email — nothing was submitted." },
      { status: 503 },
    );
  }

  const client = getPublicSupabaseClient();
  if (!client) {
    return NextResponse.json({ ok: false, error: "Enquiry service unavailable. Please contact us directly." }, { status: 503 });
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
    console.error("[ManagedByLuna] inquiry insert failed:", error?.message);
    return NextResponse.json({ ok: false, error: "We couldn't save your enquiry just now. Please reach us on WhatsApp, phone or email." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, reference: `LUNA-${String(row.id).slice(0, 8).toUpperCase()}` });
}
