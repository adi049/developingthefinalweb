/**
 * Enquiry submission service — Phase 1 contract (brief §13).
 *
 * Phase 1 intentionally does NOT connect a production database and must not
 * pretend enquiries were saved. The local implementation therefore reports
 * `status: "not-connected"` after validation, and the UI directs visitors to
 * verified direct channels (WhatsApp / phone / email from site config).
 *
 * Phase 2: implement `EnquiryService` against Supabase (insert + optional
 * notifications) and rebind the export below — the form UI stays unchanged.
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
}

export type EnquiryResult =
  | { status: "stored"; reference: string }
  | { status: "not-connected"; message: string };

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

const phaseOneService: EnquiryService = {
  async submit(payload: EnquiryPayload): Promise<EnquiryResult> {
    void payload; // Phase 1 stub: validated payload is intentionally not stored.
    // Simulated latency so the UI's loading state is exercised honestly.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return {
      status: "not-connected",
      message:
        "Your details are ready, but the enquiry inbox is not connected yet — nothing has been saved. Please reach us directly on WhatsApp, phone or email and we will take it from there.",
    };
  },
};

export const enquiryService: EnquiryService = phaseOneService;
