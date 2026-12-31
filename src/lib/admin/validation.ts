import { z } from "zod";

/** Shared server-side validation schemas (zod). Used by API routes + server actions. */

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may contain only lowercase letters, numbers and hyphens");

export const contentStatusSchema = z.enum(["draft", "published", "archived"]);

/** Only http/https project URLs are ever accepted (brief §6). */
export const projectUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .refine((value) => {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "Only http:// or https:// URLs are allowed");

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(25)
    .regex(/^[+\d][\d\s()-]*$/, "Please enter a valid phone number."),
  businessName: z.string().trim().max(160).optional().default(""),
  service: z.string().trim().min(2, "Please choose a service.").max(160),
  budgetRange: z.string().trim().min(2, "Please select a budget range.").max(120),
  description: z.string().trim().min(20, "Please add a little more detail (at least 20 characters).").max(5000),
  preferredContact: z.enum(["whatsapp", "call", "email"]),
  consent: z.literal(true, { message: "Consent is required so we can respond." }),
  /** Honeypot — must stay empty. */
  website: z.string().max(0).optional().default(""),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const stringList = (max = 30) =>
  z
    .union([z.array(z.string()), z.string()])
    .transform((v) => (Array.isArray(v) ? v : v.split("\n").map((s) => s.trim()).filter(Boolean)))
    .pipe(z.array(z.string().trim().min(1).max(200)).max(max));
