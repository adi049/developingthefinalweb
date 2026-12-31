import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: `The terms governing use of the ${siteConfig.name} website — content, services, intellectual property and liability.`,
  path: "/terms",
});

const UPDATED = "31 December 2026";

const SECTIONS: { heading: string; paragraphs: string[]; list?: string[] }[] = [
  {
    heading: "1. Acceptance",
    paragraphs: [
      `By accessing this website, you agree to these Terms & Conditions. If you do not agree, please do not use the site. "Managed By Luna" refers to the studio operating this website.`,
    ],
  },
  {
    heading: "2. Nature of this website",
    paragraphs: [
      "This site presents information about our services. Descriptions of services, processes and capabilities are accurate to the best of our knowledge at publication, but they do not constitute a binding quotation or contract. Formal scope, timelines and fees are agreed separately in a written proposal for each engagement.",
    ],
  },
  {
    heading: "3. No guaranteed outcomes",
    paragraphs: [
      "We do not guarantee search rankings, viral reach, revenue, enquiry volumes or any specific commercial outcome. Marketing and platform work involves third-party systems and audience behaviour beyond any studio's control. What we commit to is disciplined, professional execution and honest reporting.",
    ],
  },
  {
    heading: "4. Enquiries and communications",
    paragraphs: [
      "Submitting the enquiry form (currently in preview phase — see our Privacy Policy) or contacting us by phone, WhatsApp or email does not create a client relationship. We will respond to genuine enquiries and may decline work that does not fit our capacity or values.",
    ],
  },
  {
    heading: "5. Intellectual property",
    paragraphs: ["Unless otherwise credited, the content of this website — including text, design, the Luna crest and imagery, and layout — belongs to Managed By Luna or its licensors and may not be reproduced, copied or redistributed without prior written permission, other than for brief quotation with attribution."],
    list: [
      "You may share links to our pages freely",
      "Client project names and live-site links are shared with the intention of describing our work; trademarks remain their owners'",
      "Team portraits are published with the individuals' involvement in the studio",
    ],
  },
  {
    heading: "6. External links",
    paragraphs: [
      "This site links to third-party websites, including live client projects and messaging services. We are not responsible for the content, availability or privacy practices of external sites. Links are provided for convenience and verification.",
      "Forums, reviews or other user content are not solicited on this site.",
    ],
  },
  {
    heading: "7. Accuracy & availability",
    paragraphs: [
      "We work to keep information current, but the website may contain errors or outdated details, and availability is not guaranteed. We may change or withdraw content at any time without notice. Nothing on this site is professional legal, financial or medical advice.",
    ],
  },
  {
    heading: "8. Limitation of liability",
    paragraphs: [
      "To the extent permitted by law, Managed By Luna is not liable for any indirect, incidental or consequential loss arising from use of this website or reliance on its content. Nothing in these terms limits liability that cannot lawfully be limited.",
    ],
  },
  {
    heading: "9. Governing law & changes",
    paragraphs: [
      `These terms are governed by the laws of India. We may revise them as the website evolves; the version published here, dated ${UPDATED}, is operative from that date. Continued use after changes constitutes acceptance.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
        title="Terms & Conditions"
        description={`Last updated: ${UPDATED}. The short version: this site describes our work honestly; engagements are agreed in writing, project by project.`}
      />
      <section className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label="Terms and conditions text">
        <div className="mx-auto max-w-3xl space-y-10">
          {SECTIONS.map((section, i) => (
            <Reveal key={section.heading} delay={Math.min(i * 40, 160)}>
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p.slice(0, 24)} className="mt-3.5 text-base leading-relaxed text-ink-soft sm:text-[17px]">
                    {p}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-4 space-y-2.5 rounded-2xl border border-line bg-surface p-6">
                    {section.list.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-gold-bright to-crimson" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          ))}
          <Reveal>
            <p className="rounded-2xl border border-gold/35 bg-gold/8 p-6 text-sm leading-relaxed text-ink-soft">
              Questions about these terms? Write to{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold text-crimson underline-offset-4 hover:underline">
                {siteConfig.contact.email}
              </a>{" "}
              or call {siteConfig.contact.phoneDisplay}.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
