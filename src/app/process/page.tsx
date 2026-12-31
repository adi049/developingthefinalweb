import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessagesSquare, PhoneCall, ScrollText, UserCheck } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { staticContent } from "@/lib/repositories";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = buildMetadata({
  title: "Our Process — How Clients Work With the Studio",
  description:
    "Discovery, Strategy, Design, Development, Launch and Support — how Managed By Luna takes a project from first conversation to ongoing care, with clear milestones at every stage.",
  path: "/process",
});

const CLIENT_POINTS = [
  {
    icon: MessagesSquare,
    title: "One clear point of contact",
    detail: "You always know who is handling your project and where things stand. No ticket queues, no disappearing freelancers — direct conversation with the studio.",
  },
  {
    icon: ScrollText,
    title: "Scope in writing, before work begins",
    detail: "Proposals itemise what is included, the sequence and the milestones. Changes are discussed openly, never billed as surprises.",
  },
  {
    icon: UserCheck,
    title: "Your approvals at the right moments",
    detail: "You review real designs and real content at defined checkpoints — early, when changes are cheap, not after everything is built.",
  },
  {
    icon: PhoneCall,
    title: "Support after launch",
    detail: `Maintenance, updates and reporting continue after go-live. Reach us any time at ${siteConfig.contact.phoneDisplay} or on WhatsApp.`,
  },
];

export const revalidate = 60;

export default async function ProcessPage() {
  const PROCESS_STEPS = await staticContent.processSteps();
  return (
    <>
      <PageHero
        eyebrow="Our Process"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Process" }]}
        title={
          <>
            A calm journey, <span className="text-champagne-gradient">carefully managed.</span>
          </>
        }
        description="Six stages from first conversation to ongoing support. Interactive enough to follow, readable enough to trust — and the same sequence whether the brief is a website, an automation or a content rhythm."
      />

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-label="Project journey timeline">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <ProcessTimeline steps={PROCESS_STEPS} />
          </Reveal>
        </div>
      </section>

      <section className="mesh-dark noise-overlay relative overflow-hidden px-4 py-20 text-ivory sm:px-6 md:px-10 md:py-28" aria-labelledby="working-together-heading">
        <div aria-hidden className="pointer-events-none absolute -top-32 right-1/4 h-80 w-[30rem] rounded-full bg-gold/12 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <SectionHeading
            dark
            eyebrow="Working Together"
            title={
              <>
                What it feels like <span className="text-champagne-gradient">to work with us.</span>
              </>
            }
            description="Process documents describe steps. These are the experiences clients actually notice."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {CLIENT_POINTS.map((point, i) => (
              <Reveal key={point.title} delay={(i % 2) * 120}>
                <article className="glass-dark h-full rounded-[var(--radius-card)] p-8 transition-transform duration-500 hover:-translate-y-1">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05]">
                    <point.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">{point.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-ivory/70">{point.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-[var(--radius-card)] border border-line-light bg-white/5 px-8 py-7 backdrop-blur">
              <p className="max-w-xl font-serif text-xl text-ivory/85 italic">
                Ready for stage one? Discovery is just a conversation — bring your questions.
              </p>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] px-7 py-3.5 font-cinzel text-[12px] font-bold tracking-[0.18em] text-[#241a05] uppercase shadow-gold transition-transform duration-300 hover:-translate-y-0.5"
              >
                Start with Discovery <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
