"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { DEPARTMENTS as LOCAL_DEPARTMENTS } from "@/data/services";
import type { Department } from "@/lib/types";
import { BUDGET_RANGES, enquiryService, type EnquiryPayload } from "@/services/enquiry";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type FormState = Omit<EnquiryPayload, "consent"> & { consent: boolean; website: string };
type Errors = Partial<Record<keyof FormState, string>>;

const INITIAL: FormState = {
  fullName: "",
  email: "",
  phone: "",
  businessName: "",
  service: "",
  budgetRange: "",
  description: "",
  preferredContact: "whatsapp",
  consent: false,
  website: "",
};

function validate(values: FormState): Errors {
  const errors: Errors = {};
  if (values.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!/^[+\d][\d\s()-]{6,}$/.test(values.phone.trim())) errors.phone = "Please enter a valid phone number.";
  if (!values.service) errors.service = "Please choose the service you are interested in.";
  if (!values.budgetRange) errors.budgetRange = "Please select a budget range (or “Exploring”).";
  if (values.description.trim().length < 20) errors.description = "Tell us a little more (at least a sentence or two) so we can help properly.";
  if (!values.consent) errors.consent = "Please confirm consent so we can respond to your enquiry.";
  return errors;
}

const inputClasses = (error?: string) =>
  cn(
    "h-12 w-full rounded-xl border border-white/60 bg-white/70 px-4 text-[15px] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_25px_-16px_rgba(28,22,38,0.35)] backdrop-blur-sm placeholder:text-ink-faint transition-all focus:outline-none focus:ring-2",
    error ? "border-crimson-bright focus:border-crimson focus:ring-crimson/20" : "border-ink/15 focus:border-gold focus:ring-gold/25",
  );

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] text-crimson">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden /> {message}
    </p>
  );
}

/**
 * Premium enquiry form (brief §13). Validation + accessible errors +
 * loading state. Submission goes through `enquiryService` — in Phase 1 it
 * honestly reports "not connected yet" and offers direct channels; it never
 * claims an enquiry was saved.
 */
export function EnquiryForm({
  initialService = "",
  departments,
}: {
  initialService?: string;
  departments?: Department[];
}) {
  const deptList = departments && departments.length > 0 ? departments : LOCAL_DEPARTMENTS;
  const validServices = new Set<string>([
    ...deptList.map((d) => d.title),
    ...deptList.flatMap((d) => d.capabilities.map((c) => c.title)),
    "Not sure yet",
  ]);
  const [values, setValues] = useState<FormState>({
    ...INITIAL,
    service: validServices.has(initialService) ? initialService : "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "not-connected" | "stored" | "error">("idle");
  const [resultMessage, setResultMessage] = useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = Object.keys(errs)[0] as keyof FormState;
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    const result = await enquiryService.submit(values);
    if (result.status === "stored") {
      setResultMessage(result.reference);
      setStatus("stored");
      setValues({ ...INITIAL, service: values.service });
    } else if (result.status === "not-connected") {
      setResultMessage(result.message);
      setStatus("not-connected");
    } else {
      setResultMessage(result.message);
      setStatus("error");
    }
  }

  const contactOptions: { value: EnquiryPayload["preferredContact"]; label: string }[] = [
    { value: "whatsapp", label: "WhatsApp" },
    { value: "call", label: "Phone Call" },
    { value: "email", label: "Email" },
  ];

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-6" aria-describedby="form-note">

      {/* Honeypot — invisible to humans, traps spam bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden" >
        <label>
          Your website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => set("website", e.target.value)}
          />
        </label>
      </div>

      <p id="form-note" className="text-sm text-ink-faint">
        Fields marked * are required. We only use your details to respond to this enquiry.
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="field-fullName" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Full Name *
          </label>
          <input
            id="field-fullName"
            type="text"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => set("fullName", e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "error-fullName" : undefined}
            placeholder="Your name"
            className={inputClasses(errors.fullName)}
          />
          <FieldError id="error-fullName" message={errors.fullName} />
        </div>
        <div>
          <label htmlFor="field-phone" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Phone *
          </label>
          <input
            id="field-phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "error-phone" : undefined}
            placeholder="+91 …"
            className={inputClasses(errors.phone)}
          />
          <FieldError id="error-phone" message={errors.phone} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="field-email" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Email *
          </label>
          <input
            id="field-email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "error-email" : undefined}
            placeholder="you@business.com"
            className={inputClasses(errors.email)}
          />
          <FieldError id="error-email" message={errors.email} />
        </div>
        <div>
          <label htmlFor="field-businessName" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Business Name
          </label>
          <input
            id="field-businessName"
            type="text"
            autoComplete="organization"
            value={values.businessName}
            onChange={(e) => set("businessName", e.target.value)}
            placeholder="Your business (optional)"
            className={inputClasses()}
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="field-service" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Interested Service *
          </label>
          <select
            id="field-service"
            value={values.service}
            onChange={(e) => set("service", e.target.value)}
            aria-invalid={Boolean(errors.service)}
            aria-describedby={errors.service ? "error-service" : undefined}
            className={cn(inputClasses(errors.service), !values.service && "text-ink-faint")}
          >
            <option value="" disabled>
              Select a service…
            </option>
            {deptList.map((dept) => (
              <optgroup key={dept.slug} label={dept.name}>
                <option value={dept.title}>{`Everything in ${dept.name}`}</option>
                {dept.capabilities.map((c) => (
                  <option key={c.slug} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="Not sure yet">Not sure yet — advise me</option>
          </select>
          <FieldError id="error-service" message={errors.service} />
        </div>
        <div>
          <label htmlFor="field-budgetRange" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
            Budget Range *
          </label>
          <select
            id="field-budgetRange"
            value={values.budgetRange}
            onChange={(e) => set("budgetRange", e.target.value)}
            aria-invalid={Boolean(errors.budgetRange)}
            aria-describedby={errors.budgetRange ? "error-budgetRange" : undefined}
            className={cn(inputClasses(errors.budgetRange), !values.budgetRange && "text-ink-faint")}
          >
            <option value="" disabled>
              Select a range…
            </option>
            {BUDGET_RANGES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <FieldError id="error-budgetRange" message={errors.budgetRange} />
        </div>
      </div>

      <div>
        <label htmlFor="field-description" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
          Project Description *
        </label>
        <textarea
          id="field-description"
          rows={5}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "error-description" : undefined}
          placeholder="Tell us about your project: what you do, what you need, and any timelines…"
          className={cn(inputClasses(errors.description), "h-auto py-3.5 leading-relaxed")}
        />
        <FieldError id="error-description" message={errors.description} />
      </div>

      <fieldset>
        <legend className="mb-2.5 font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">Preferred Contact Method</legend>
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Preferred contact method">
          {contactOptions.map((opt) => (
            <label key={opt.value} className="cursor-pointer">
              <input
                type="radio"
                name="preferredContact"
                value={opt.value}
                checked={values.preferredContact === opt.value}
                onChange={() => set("preferredContact", opt.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "inline-flex rounded-full border px-5 py-2.5 text-sm font-medium transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2",
                  values.preferredContact === opt.value
                    ? "border-abyss bg-abyss text-ivory"
                    : "border-ink/20 bg-surface text-ink-soft hover:border-gold",
                )}
              >
                {opt.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-soft">
          <input
            id="field-consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "error-consent" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#9f1239]"
          />
          <span>
            I consent to Managed By Luna contacting me about this enquiry by my preferred method. *
          </span>
        </label>
        <FieldError id="error-consent" message={errors.consent} />
      </div>

      {status === "stored" && (
        <div role="status" className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
          <p className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
            <span>
              <strong className="font-display tracking-wide">Enquiry received — thank you.</strong>
              <br />
              Reference <span className="font-mono font-semibold">{resultMessage}</span>. We’ll respond via your preferred
              contact method. Need us sooner? WhatsApp or call {siteConfig.contact.phoneDisplay}.
            </span>
          </p>
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="rounded-2xl border border-crimson/30 bg-crimson/5 p-5">
          <p className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson" aria-hidden />
            <span>{resultMessage}</span>
          </p>
        </div>
      )}

      {status === "not-connected" && (
        <div role="status" className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
          <p className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden />
            <span>
              <strong className="font-display tracking-wide">Thank you — your details are validated and ready.</strong>
              <br />
              {resultMessage} (Nothing was submitted or stored.)
            </span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5 pl-8">
            <a
              href={siteConfig.contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-abyss px-5 py-2.5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-ivory uppercase"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#4ce080]" /> WhatsApp {siteConfig.contact.phoneDisplay}
            </a>
            <a
              href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(`Project enquiry — ${values.service || "New enquiry"}`)}`}
              className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-ink uppercase transition-colors hover:border-gold"
            >
              <Mail className="h-4 w-4" aria-hidden /> Email Us Instead
            </a>
          </div>
        </div>
      )}

      <Button type="submit" size="lg" disabled={status === "sending"} className="w-full sm:w-auto">
        {status === "sending" ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Send Enquiry <Send className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
          </>
        )}
      </Button>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-faint">
        <span className="inline-flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5" aria-hidden /> {siteConfig.contact.phoneDisplay}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5" aria-hidden /> {siteConfig.contact.email}
        </span>
      </p>
    </form>
  );
}
