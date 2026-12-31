import type { Department } from "@/lib/types";

/**
 * The four Luna departments and their 40 capabilities (brief §8).
 * Copy describes what the studio builds/manages — no guaranteed outcomes.
 */
export const DEPARTMENTS: Department[] = [
  {
    slug: "luna-digital",
    index: "01",
    name: "LUNA DIGITAL",
    shortName: "Digital",
    title: "Digital Development",
    strapline: "Websites, applications and business systems — designed around your identity, engineered to perform.",
    description:
      "Luna Digital designs and builds the platforms your business runs on: premium websites, e-commerce, web and mobile applications, dashboards, CRMs and booking systems. Every build starts from your brand and ends with something maintainable.",
    accent: "gold",
    capabilities: [
      { slug: "business-website-development", title: "Business Website Development", summary: "A complete, custom website that presents your business professionally — services, proof points and a clear path to enquiry.", deliverables: ["Custom design system", "Responsive build", "Service & contact structure", "SEO-ready foundations"] },
      { slug: "landing-pages", title: "Landing Pages", summary: "Focused single-purpose pages built around one offer, campaign or conversion goal — no distractions, one clear next step.", deliverables: ["Offer-led layout", "Enquiry form integration", "Mobile-first design", "Analytics tagging"] },
      { slug: "e-commerce", title: "E-commerce", summary: "Online stores that make products easy to browse, trust and buy — from catalogues to checkout and order basics.", deliverables: ["Product catalogue", "Cart & checkout", "Payment integration", "Order management basics"] },
      { slug: "web-applications", title: "Web Applications", summary: "Custom web apps for operations you currently run in spreadsheets, chats and scattered tools.", deliverables: ["Custom workflows", "User roles & permissions", "Data dashboards", "Third-party integrations"] },
      { slug: "mobile-applications", title: "Mobile Applications", summary: "Focused mobile apps for customers or internal teams, designed for everyday repeated use.", deliverables: ["iOS/Android-ready build", "Offline-friendly basics", "Push-friendly architecture", "Store preparation support"] },
      { slug: "admin-dashboards", title: "Admin Dashboards", summary: "One calm place to see records, statuses and activity instead of chasing information across apps.", deliverables: ["Overview cards & tables", "Filters and search", "Role-based views", "Exportable reports"] },
      { slug: "crm-systems", title: "CRM Systems", summary: "A practical customer record system: who enquired, what was promised, and what happens next.", deliverables: ["Contact & pipeline views", "Follow-up reminders", "Activity history", "Team assignment"] },
      { slug: "booking-systems", title: "Booking Systems", summary: "Online booking with schedules, confirmations and reminders that reduce no-shows and back-and-forth.", deliverables: ["Calendar & slots", "Confirmations", "Reminder workflows", "Admin approvals"] },
      { slug: "custom-business-software", title: "Custom Business Software", summary: "Purpose-built internal tools shaped around how your business actually works today.", deliverables: ["Requirements workshops", "Phased delivery", "Training-friendly UI", "Documentation"] },
      { slug: "website-maintenance", title: "Website Maintenance", summary: "Ongoing updates, fixes and small improvements so your website stays fast, secure and current.", deliverables: ["Content updates", "Performance checks", "Security updates", "Monthly activity summary"] },
    ],
  },
  {
    slug: "luna-automate",
    index: "02",
    name: "LUNA AUTOMATE",
    shortName: "Automate",
    title: "AI & Automation",
    strapline: "AI assistants and workflow automation that remove repetitive work from your team's day.",
    description:
      "Luna Automate connects your existing tools — website, WhatsApp, CRM and calendars — with AI assistants and sensible automations. The goal is never novelty: it is fewer missed enquiries, faster replies and less manual chasing.",
    accent: "violet",
    capabilities: [
      { slug: "ai-chatbots", title: "AI Chatbots", summary: "Website and messaging assistants that answer common questions accurately from your own business information.", deliverables: ["Knowledge-base answers", "Friendly handover to a human", "Branded tone", "Conversation logging"] },
      { slug: "ai-business-assistants", title: "AI Business Assistants", summary: "Internal assistants that draft, summarise and search across your documents and messages on demand.", deliverables: ["Document Q&A", "Drafting support", "Meeting summaries", "Staff guidance prompts"] },
      { slug: "whatsapp-automation", title: "WhatsApp Automation", summary: "Structured WhatsApp flows for enquiries, confirmations and follow-ups — with humans in control.", deliverables: ["Quick-reply flows", "Auto acknowledgements", "Lead capture forms", "Escalation rules"] },
      { slug: "crm-automation", title: "CRM Automation", summary: "Automatic field updates, assignments and next-step reminders so your pipeline stays honest.", deliverables: ["Lead routing", "Stage automation", "Follow-up tasks", "Pipeline hygiene checks"] },
      { slug: "lead-management-automation", title: "Lead Management Automation", summary: "Every enquiry captured, acknowledged and queued for follow-up — nothing lost between channels.", deliverables: ["Multi-channel capture", "Instant acknowledgement", "Priority scoring basics", "Follow-up queues"] },
      { slug: "appointment-workflows", title: "Appointment Workflows", summary: "Booking, confirmation, reminder and reschedule flows that run themselves.", deliverables: ["Booking capture", "Reminder sequences", "Reschedule handling", "No-show flags"] },
      { slug: "document-automation", title: "Document Automation", summary: "Templates that generate filled documents from structured inputs — quotes, letters, summaries.", deliverables: ["Template design", "Field mapping", "Preview & approval", "File organisation"] },
      { slug: "reporting-assistants", title: "Reporting Assistants", summary: "Weekly and monthly summaries drafted from your numbers, ready for a human to sense-check.", deliverables: ["Automated data pulls", "Narrative summaries", "Scheduled delivery", "Anomaly flags"] },
      { slug: "custom-ai-integrations", title: "Custom AI Integrations", summary: "Bespoke connections between your tools and AI models, scoped around a real workflow.", deliverables: ["Workflow discovery", "API integration", "Guardrails & fallbacks", "Staff training"] },
      { slug: "internal-business-tools", title: "Internal Business Tools", summary: "Small, focused internal tools — calculators, trackers, approval screens — built for your team only.", deliverables: ["Role-based access", "Fast, simple UI", "Audit trail basics", "Ongoing support"] },
    ],
  },
  {
    slug: "luna-creative",
    index: "03",
    name: "LUNA CREATIVE",
    shortName: "Creative",
    title: "Creative & Social Media",
    strapline: "Content strategy, editing and design that keep your brand visible, consistent and credible.",
    description:
      "Luna Creative plans, produces and manages your social presence: strategy, calendars, reels, posts, carousels, editing and brand identity. Raw phone footage in — polished, on-brand content out.",
    accent: "crimson",
    capabilities: [
      { slug: "social-media-management", title: "Social Media Management", summary: "End-to-end management of your profiles: planning, posting, stories, replies and monitoring.", deliverables: ["Content calendar", "Publishing & scheduling", "Story management", "Monthly review"] },
      { slug: "content-strategy", title: "Content Strategy", summary: "A clear plan for what to say, why, and in what order — so every post serves a purpose.", deliverables: ["Audience & pillars", "Topic roadmap", "Hook & format notes", "Keyword themes"] },
      { slug: "reels-editing", title: "Reels Editing", summary: "Raw clips turned into watchable reels: cuts, captions, hooks, music sync and platform formatting.", deliverables: ["Edit & transitions", "Burnt-in subtitles", "Hook optimisation", "Cover frames"] },
      { slug: "video-editing", title: "Video Editing", summary: "Longer-form editing for promotions, testimonials and explainers, cut for attention and comprehension.", deliverables: ["Narrative edit", "Colour correction", "Sound cleanup", "Multi-format exports"] },
      { slug: "graphic-design", title: "Graphic Design", summary: "On-brand graphics for posts, offers, menus and campaigns — designed once, reused everywhere.", deliverables: ["Template system", "Campaign creatives", "Print-ready files", "Brand assets"] },
      { slug: "carousel-design", title: "Carousel Design", summary: "Swipeable educational and storytelling posts structured to be saved and shared.", deliverables: ["Slide narrative", "Consistent layout system", "Caption pairings", "Series formats"] },
      { slug: "content-calendars", title: "Content Calendars", summary: "A visible month-ahead plan your whole team can see and approve without chaos.", deliverables: ["30-day planning", "Approval workflow", "Asset checklist", "Deadline tracking"] },
      { slug: "publishing-and-scheduling", title: "Publishing & Scheduling", summary: "Reliable publishing at sensible times, with captions, hashtags and platform formatting handled.", deliverables: ["Scheduling tools setup", "SEO-focused captions", "Hashtag strategy", "Publishing checks"] },
      { slug: "brand-identity", title: "Brand Identity", summary: "Logos, palettes and type systems that give your business one recognisable face everywhere.", deliverables: ["Logo suite", "Colour & type palette", "Usage guidelines", "Asset library"] },
      { slug: "creative-direction", title: "Creative Direction", summary: "A guiding eye across shoots, content and design so everything feels like one brand, not fragments.", deliverables: ["Moodboards & references", "Shot lists", "Style guidance", "Review rounds"] },
    ],
  },
  {
    slug: "luna-growth",
    index: "04",
    name: "LUNA GROWTH",
    shortName: "Growth",
    title: "Marketing & Growth",
    strapline: "SEO, ads and analytics that make your presence findable — and measurable.",
    description:
      "Luna Growth brings disciplined marketing practice: local and technical SEO, Google Business Profile care, Meta and Google Ads, lead generation and honest reporting. No guaranteed rankings, no viral promises — structured work, clearly reported.",
    accent: "electric",
    capabilities: [
      { slug: "local-seo", title: "Local SEO", summary: "Being found by nearby customers searching for what you do, where you do it.", deliverables: ["Local keyword planning", "On-page localisation", "Citation basics", "Review process setup"] },
      { slug: "technical-seo", title: "Technical SEO", summary: "Site speed, structure and crawlability fixes that help search engines understand your pages.", deliverables: ["Technical audit", "Fix implementation", "Schema basics", "Indexing care"] },
      { slug: "on-page-seo", title: "On-Page SEO", summary: "Titles, headings and content structured around real search intent — readable for humans first.", deliverables: ["Keyword mapping", "Meta writing", "Internal linking", "Content refresh"] },
      { slug: "google-business-profile", title: "Google Business Profile Management", summary: "Your profile kept accurate, active and review-aware — the closest thing to a digital storefront.", deliverables: ["Profile optimisation", "Photo & post updates", "Review monitoring", "Q&A care"] },
      { slug: "meta-ads", title: "Meta Ads", summary: "Facebook and Instagram campaigns built around enquiry quality, with creative testing built in.", deliverables: ["Campaign setup", "Audience targeting", "Creative testing", "Budget management"] },
      { slug: "google-ads", title: "Google Ads", summary: "Search-led campaigns for people actively looking — tightly scoped keywords and honest budgets.", deliverables: ["Keyword structure", "Ad copywriting", "Landing page alignment", "Bid & budget care"] },
      { slug: "lead-generation", title: "Lead Generation", summary: "Campaigns and capture systems designed around enquiries you can actually follow up.", deliverables: ["Offer & funnel design", "Capture forms", "Lead routing", "Follow-up workflow"] },
      { slug: "conversion-optimization", title: "Conversion Optimization", summary: "Systematic improvements to pages and flows so more visitors become enquiries.", deliverables: ["Funnel review", "A/B test planning", "Form optimisation", "Trust-signal placement"] },
      { slug: "website-analytics", title: "Website Analytics", summary: "Measurement set up properly, so decisions come from your traffic — not guesses.", deliverables: ["GA4 setup", "Event tracking", "Goal configuration", "Dashboard basics"] },
      { slug: "marketing-reporting", title: "Marketing Reporting", summary: "Plain-language reports: what ran, what it cost, what came back, what happens next.", deliverables: ["Scheduled reports", "Channel summaries", "Next-step recommendations", "Q&A walkthroughs"] },
    ],
  },
];

export function getDepartment(slug: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.slug === slug);
}

export function getCapability(departmentSlug: string, capabilitySlug: string) {
  const department = getDepartment(departmentSlug);
  const capability = department?.capabilities.find((c) => c.slug === capabilitySlug);
  return department && capability ? { department, capability } : undefined;
}

export type CapabilityWithDepartment = {
  department: Department;
  capability: Department["capabilities"][number];
};

export function listAllCapabilities(): CapabilityWithDepartment[] {
  return DEPARTMENTS.flatMap((department) =>
    department.capabilities.map((capability) => ({ department, capability })),
  );
}
