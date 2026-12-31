import type { ProcessStep, FaqItem } from "@/lib/types";

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: "01",
    title: "Discovery",
    detail:
      "We start by understanding your business properly — what you sell, who it is for, how enquiries arrive today, and what “working” would look like. No templates, no assumptions: a focused conversation and a look at your current presence.",
    deliverables: ["Discovery conversation", "Current-presence review", "Goals & constraints noted"],
  },
  {
    index: "02",
    title: "Strategy",
    detail:
      "Discovery becomes a plan: scope, structure, content needs and a realistic sequence of work. You see exactly what will be built or managed, in what order, and what we need from you at each point.",
    deliverables: ["Proposal & scope", "Content/structure plan", "Timeline & milestones"],
  },
  {
    index: "03",
    title: "Design",
    detail:
      "Identity-led design means your brand leads the interface — typography, colour, imagery and layout composed as one system. You review real screens, not moodboard words, before anything is built.",
    deliverables: ["Homepage & key screens", "Design system tokens", "Review & refinement round"],
  },
  {
    index: "04",
    title: "Development",
    detail:
      "Design becomes a fast, responsive build. Websites and systems are engineered mobile-first, accessible by default, and connected to the tools your team already uses where automation is part of the brief.",
    deliverables: ["Responsive build", "Integrations & automation", "Content loading", "Staging review"],
  },
  {
    index: "05",
    title: "Launch",
    detail:
      "We test across devices, check forms and links end-to-end, configure measurement, and go live deliberately — then confirm everything still works in the real world, not just in staging.",
    deliverables: ["Cross-device testing", "Analytics configured", "Go-live checks", "Handover walkthrough"],
  },
  {
    index: "06",
    title: "Support",
    detail:
      "A launch is the start, not the finish. Maintenance, content updates, campaign care and plain-language reporting keep your presence improving month after month — with a human on the other end of the line.",
    deliverables: ["Maintenance & updates", "Content/platform care", "Monthly reporting", "Next-step planning"],
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "What does Managed By Luna actually do?",
    answer:
      "We are one studio covering four departments: Luna Digital (websites, applications and business systems), Luna Automate (AI assistants and workflow automation), Luna Creative (social media, content and editing) and Luna Growth (SEO, ads and analytics). Most clients engage more than one — a website from Digital, content from Creative, and the automation that ties them together.",
  },
  {
    question: "How do we start a project?",
    answer:
      "Begin with Discovery: a conversation about your business, goals and current presence. We then return a clear proposal with scope, sequence and what we need from you. You can start the conversation from the Contact page, by phone, or on WhatsApp.",
  },
  {
    question: "How long does a website take?",
    answer:
      "Timelines depend on scope: a focused business website is measured in weeks, while larger platforms and custom systems are planned in phases. Your proposal will set out milestones honestly, and we flag risks early rather than padding dates quietly.",
  },
  {
    question: "What do your services cost?",
    answer:
      "Costs follow scope — a landing page, a full website, and an automation system are different engagements. Rather than publishing generic price bands that mislead, we scope each project properly during Discovery and propose a fixed, itemised plan. Ongoing services (management, maintenance, campaigns) are agreed monthly with no surprises.",
  },
  {
    question: "Can you work with our existing website or tools?",
    answer:
      "Usually, yes. We regularly build around existing websites, CRMs, calendars and messaging channels. Where a rebuild is cleaner than patching, we will say so plainly and explain why — the recommendation follows the work, not the effort.",
  },
  {
    question: "How does social media management work with you?",
    answer:
      "We plan a monthly calendar (reels, posts, carousels, stories), edit your raw photos and footage into on-brand content, write SEO-conscious captions, publish on schedule, and handle community and inquiry management. You approve the plan; we run the rhythm.",
  },
  {
    question: "Do you shoot photos and videos for us?",
    answer:
      "Our editing and content services work from footage you provide — phone videos, product photos and clips you already have. That keeps costs predictable and quality in your hands. If you need a shoot day arranged, tell us what you have in mind during Discovery and we will discuss realistic options honestly rather than overselling production we do not control.",
  },
  {
    question: "Do you guarantee rankings, virality or revenue?",
    answer:
      "No — and you should be cautious of anyone who does. We guarantee disciplined work: sound technical foundations, honest targeting, structured content and reporting you can verify. Outcomes depend on your market and execution together; our job is to make yours measurably stronger.",
  },
  {
    question: "Will we be able to update things ourselves?",
    answer:
      "Where it makes sense, yes: we build with maintainable structures and walk you through handover. Many clients prefer we handle ongoing updates and content under a support arrangement — either way, nothing is locked behind us.",
  },
  {
    question: "How are automations and AI handled responsibly?",
    answer:
      "Automations are designed with human handover built in: assistants answer from your approved information, escalate what they are unsure about, and never replace your judgment on sensitive matters. You approve the rules before anything goes live.",
  },
  {
    question: "What happens after launch?",
    answer:
      "Support: maintenance, updates, content and campaign care, and reporting in plain language. We review what is working, recommend the next sensible step, and keep your presence improving rather than ageing.",
  },
];
