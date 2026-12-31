/**
 * Enquiry submission service — Phase 2 implementation (brief §9).
 *
 * The browser calls POST /api/enquiry, which validates server-side (zod),
 * applies honeypot + rate limiting, and inserts through the anon key under
 * an INSERT-only RLS policy. On success the visitor gets a real confirmation
 * reference; the enquiry appears in the admin inbox immediately.
 *
 * The form UI (validation, field errors, loading state) is unchanged from
 * Phase 1 — only the transport and result handling were upgraded here.
 */

export interface EnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  budgetRange: string;
  description: string;
  preferredContact: "whatsapp" | "call" | "email";
  consent: boolean;
  /** Honeypot — bots fill this; humans never see it. */
  website?: string;
}

export type EnquiryResult =
  | { status: "stored"; reference: string }
  | { status: "not-connected"; message: string }
  | { status: "error"; message: string };

export interface EnquiryService {
  submit(payload: EnquiryPayload): Promise<EnquiryResult>;
}

export const BUDGET_RANGES = [
  "Exploring — not sure yet",
  "Under ₹50,000",
  "₹50,000 – ₹1,50,000",
  "₹1,50,000 – ₹5,00,000",
  "₹5,00,000+",
  "Ongoing monthly partnership",
] as const;

const apiService: EnquiryService = {
  async submit(payload: EnquiryPayload): Promise<EnquiryResult> {
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, website: payload.website ?? "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; error?: string };
      if (res.ok && data.ok) {
        return { status: "stored", reference: data.reference ?? "LUNA-RECEIVED" };
      }
      if (res.status === 503) {
        return {
          status: "not-connected",
          message: data.error ?? "The enquiry inbox is not connected yet — nothing has been saved.",
        };
      }
      return { status: "error", message: data.error ?? "Something went wrong sending your enquiry. Please try again or reach us directly." };
    } catch {
      return { status: "error", message: "Network error. Please check your connection or reach us on WhatsApp, phone or email." };
    }
  },
};

export const enquiryService: EnquiryService = apiService;
