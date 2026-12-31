import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock3, Mail, MessagesSquare, Phone, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EnquiryForm } from "@/components/sections/enquiry-form";
import { departments as departmentsRepo } from "@/lib/repositories";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";

export const metadata: Metadata = buildMetadata({
  title: "Contact — Start a Project",
  description:
    "Tell Managed By Luna about your project: websites, AI automation, creative content or growth. Reach us by enquiry form, WhatsApp, phone or email.",
  path: "/contact",
});

const CHANNELS = [
  {
    icon: <WhatsAppIcon className="h-6 w-6 text-[#1faa55]" />,
    title: "WhatsApp",
    detail: siteConfig.contact.phoneDisplay,
    action: "Start a chat",
    href: siteConfig.contact.whatsapp,
    external: true,
  },
  {
    icon: <Phone className="h-6 w-6 text-gold" aria-hidden />,
    title: "Call the Studio",
    detail: siteConfig.contact.phoneDisplay,
    action: "Call now",
    href: `tel:${siteConfig.contact.phoneTel}`,
    external: false,
  },
  {
    icon: <Mail className="h-6 w-6 text-crimson" aria-hidden />,
    title: "Email",
    detail: siteConfig.contact.email,
    action: "Write to us",
    href: `mailto:${siteConfig.contact.email}`,
    external: false,
  },
];

const NEXT_STEPS = [
  { title: "We listen", detail: "Your enquiry reaches the studio directly — no call centres, no ticket black holes." },
  { title: "We reply personally", detail: "A human responds on your preferred channel, usually with thoughtful questions before any proposal." },
  { title: "Discovery first", detail: "We scope properly, then propose in writing: plan, sequence and milestones. Nothing is sold blind." },
];

interface SearchParams {
  searchParams: Promise<{ service?: string }>;
}

export const revalidate = 60;

export default async function ContactPage({ searchParams }: SearchParams) {
  const [{ service }, departmentList] = await Promise.all([searchParams, departmentsRepo.list()]);
  const initialService = typeof service === "string" ? service : "";

  return (
    <>
      <PageHero
        eyebrow="Contact"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        title={
          <>
            Let’s build what <span className="text-champagne-gradient">comes next.</span>
          </>
        }
        description="Tell us about your business and what you need. One honest conversation is all it takes to begin — websites, automation, creative or growth."
      />

      <section className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label="Contact Managed By Luna">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <h2 className="font-display text-2xl font-bold text-ink">Reach us directly</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                Prefer to talk first? These verified channels reach the studio — pick whichever suits you.
              </p>
            </Reveal>
            <div className="mt-8 space-y-4">
              {CHANNELS.map((channel, i) => (
                <Reveal key={channel.title} delay={i * 100}>
                  <a
                    href={channel.href}
                    {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lift"
                  >
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-ivory">{channel.icon}</span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-bold text-ink">{channel.title}</span>
                      <span className="block truncate text-sm text-ink-soft">{channel.detail}</span>
                      <span className="mt-1 block font-cinzel text-[10px] font-bold tracking-[0.22em] text-crimson uppercase">{channel.action} →</span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal delay={200}>
              <div className="mt-8 rounded-[var(--radius-card)] border border-gold/35 bg-gold/8 p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                  <ShieldCheck className="h-5 w-5 text-gold" aria-hidden /> A note on this form
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                  Enquiries submitted here are saved securely to the studio inbox and answered personally. If the
                  inbox is ever unavailable, the form will tell you plainly and you can still reach us instantly on
                  WhatsApp, phone or email above. We never share your details.
                </p>
              </div>
            </Reveal>

            <Reveal delay={260}>
              <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                  <Clock3 className="h-5 w-5 text-crimson" aria-hidden /> What happens next
                </h3>
                <ol className="mt-4 space-y-4">
                  {NEXT_STEPS.map((step, i) => (
                    <li key={step.title} className="flex gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-abyss font-mono text-[11px] font-bold text-gold-pale">
                        {i + 1}
                      </span>
                      <span>
                        <span className="block text-[15px] font-semibold text-ink">{step.title}</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">{step.detail}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 flex items-start gap-2.5 border-t border-line pt-4 text-sm text-ink-faint">
                  <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                  Prefer to talk through scope first? That is exactly what Discovery is for.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <Reveal delay={120}>
              <div className="rounded-[1.5rem] border border-line bg-surface p-7 shadow-lift sm:p-10">
                <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-bold text-ink">Project Enquiry</h2>
                <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                  A few details help us respond properly: your business, the service you have in mind, and what success
                  looks like.
                </p>
                <div className="mt-8">
                  <Suspense fallback={<p className="text-sm text-ink-faint">Preparing the form…</p>}>
                    <EnquiryForm initialService={initialService} departments={departmentList} />
                  </Suspense>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
