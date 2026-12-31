import type { Department } from "@/lib/types";

/**
 * The four Luna departments and their 74 capabilities (Lunar Experience catalogue).
 * Mirrored into the database by migrations 0002 (original 40) + 0005 (additions) + 0007 (legacy website types, boosted posts, enriched management/ads entries).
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
    accent: "electric",
    capabilities: [
      { slug: "business-website-development", title: "Business Website Development", summary: "A complete, custom website that presents your business professionally — services, proof points and a clear path to enquiry.", deliverables: ["Custom design system", "Responsive build", "Service & contact structure", "SEO-ready foundations"] },
      { slug: "corporate-websites", title: "Corporate Websites", summary: "Structured, credible websites for established companies — department pages, leadership profiles and document sections included.", deliverables: ["Multi-section architecture", "Team & leadership pages", "Careers & document sections", "Governance-ready structure"] },
      { slug: "website-redesign", title: "Website Redesign", summary: "Your existing website, rebuilt properly: keep what works, fix how it looks, loads and converts.", deliverables: ["Content & SEO audit", "New design system", "Redirect & URL care", "Launch migration checklist"] },
      { slug: "saas-platforms", title: "SaaS Platforms", summary: "Subscription software products with accounts, billing basics and the admin tooling to run them day to day.", deliverables: ["User onboarding flows", "Plans & billing integration", "Admin console", "Usage instrumentation"] },
      { slug: "client-portals", title: "Client Portals", summary: "Secure customer areas for documents, orders, bookings and support — less email ping-pong for everyone.", deliverables: ["Secure login areas", "Document & order views", "Message threads", "Access logging basics"] },
      { slug: "management-software", title: "Management Software", summary: "Operations software for libraries, clinics, institutes and teams — records, schedules and reports in one place.", deliverables: ["Record management", "Scheduling & registers", "Reports & exports", "Staff roles & permissions"] },
      { slug: "website-optimization", title: "Website Optimization", summary: "Speed, clarity and conversion fixes for a live website — measured before and after, not guessed.", deliverables: ["Performance audit", "Speed fixes", "Page clarity passes", "Before/after reporting"] },
      { slug: "luxury-websites", title: "Luxury Websites", summary: "High-end visual experiences focused on premium brand positioning — restraint, space and flawless detail.", deliverables: ["Editorial art direction", "Premium typography & pacing", "Concierge enquiry pathways", "Detail-level polish passes"] },
      { slug: "classic-websites", title: "Classic Websites", summary: "Elegant, clean and timeless layouts for businesses that prefer a sophisticated, enduring identity.", deliverables: ["Timeless layout system", "Refined type & spacing", "Trust-first structure", "Easy long-term upkeep"] },
      { slug: "aesthetic-websites", title: "Aesthetic Websites", summary: "Visually expressive websites built around strong design, photography and branding.", deliverables: ["Visual-first composition", "Photography-led sections", "Brand-aligned styling", "Gallery & lookbook flows"] },
      { slug: "portfolio-websites", title: "Portfolio Websites", summary: "Personal and professional portfolios designed to showcase work effectively and win enquiries.", deliverables: ["Work presentation system", "Case-study layouts", "About & credibility sections", "Enquiry pathways"] },
      { slug: "creative-websites", title: "Creative Websites", summary: "Experimental, visually distinctive digital experiences for brands that want to be remembered.", deliverables: ["Concept-led design", "Motion & interaction design", "Distinctive page compositions", "Memorable launch moments"] },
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
      { slug: "ai-customer-support", title: "AI Customer Support Systems", summary: "Support assistants that answer routine questions instantly and hand over to a human with the full conversation context.", deliverables: ["Instant routine answers", "Human handover with context", "Escalation rules", "Quality review"] },
      { slug: "ai-lead-qualification", title: "AI Lead Qualification", summary: "Enquiries assessed against your criteria the moment they arrive, so your team follows up the right ones first.", deliverables: ["Qualification criteria setup", "Instant acknowledgement", "Priority routing", "Human review queues"] },
      { slug: "telegram-automation", title: "Telegram Automation", summary: "Owner alerts, lead notifications and simple management flows inside Telegram — the same control-center pattern this website itself uses.", deliverables: ["Instant lead alerts", "Command menus", "Approval flows", "Activity summaries"] },
      { slug: "email-workflows", title: "Email Workflows", summary: "Acknowledgements, reminders and follow-ups sent in sequence — with send rules your team controls.", deliverables: ["Enquiry acknowledgements", "Reminder sequences", "Follow-up cadence", "Template care"] },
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
      "Luna Creative plans, edits and manages your social presence: strategy, calendars, reels, posts, carousels, editing and brand identity. We work from footage you provide — phone videos, product photos and clips you already have — and turn them into polished, on-brand content. Shooting is not part of the standard service; if you need a shoot day arranged, we will discuss realistic options with you during Discovery rather than promise production we do not control.",
    accent: "crimson",
    capabilities: [
      { slug: "social-media-management", title: "Social Media Management", summary: "End-to-end management of your profiles: planning, posting, stories, replies and monitoring. A sample managed rhythm might be three reels, three posts and three carousels a week plus daily stories — always tailored to your platforms and capacity, never a blanket guarantee.", deliverables: ["Content calendar", "Publishing & scheduling", "Story management", "Monthly review", "Plan → Collect → Create → Optimize → Publish → Analyze workflow"] },
      { slug: "content-strategy", title: "Content Strategy", summary: "A clear plan for what to say, why, and in what order — so every post serves a purpose.", deliverables: ["Audience & pillars", "Topic roadmap", "Hook & format notes", "Keyword themes"] },
      { slug: "reels-editing", title: "Reels Editing", summary: "Raw clips turned into watchable reels: cuts, captions, hooks, music sync and platform formatting.", deliverables: ["Edit & transitions", "Burnt-in subtitles", "Hook optimisation", "Cover frames"] },
      { slug: "video-editing", title: "Video Editing", summary: "Longer-form editing for promotions, testimonials and explainers, cut for attention and comprehension.", deliverables: ["Narrative edit", "Colour correction", "Sound cleanup", "Multi-format exports"] },
      { slug: "graphic-design", title: "Graphic Design", summary: "On-brand graphics for posts, offers, menus and campaigns — designed once, reused everywhere.", deliverables: ["Template system", "Campaign creatives", "Print-ready files", "Brand assets"] },
      { slug: "carousel-design", title: "Carousel Design", summary: "Swipeable educational and storytelling posts structured to be saved and shared.", deliverables: ["Slide narrative", "Consistent layout system", "Caption pairings", "Series formats"] },
      { slug: "content-calendars", title: "Content Calendars", summary: "A visible month-ahead plan your whole team can see and approve without chaos.", deliverables: ["30-day planning", "Approval workflow", "Asset checklist", "Deadline tracking"] },
      { slug: "publishing-and-scheduling", title: "Publishing & Scheduling", summary: "Reliable publishing at sensible times, with captions, hashtags and platform formatting handled.", deliverables: ["Scheduling tools setup", "SEO-focused captions", "Hashtag strategy", "Publishing checks"] },
      { slug: "brand-identity", title: "Brand Identity", summary: "Logos, palettes and type systems that give your business one recognisable face everywhere.", deliverables: ["Logo suite", "Colour & type palette", "Usage guidelines", "Asset library"] },
      { slug: "creative-direction", title: "Creative Direction", summary: "A guiding eye across content and design so everything feels like one brand, not fragments.", deliverables: ["Moodboards & references", "Shot lists", "Style guidance", "Review rounds"] },
      { slug: "social-media-strategy", title: "Social Media Strategy", summary: "A platform-by-platform plan: where your customers are, what each channel is for, and how success is judged.", deliverables: ["Channel roles & goals", "Audience mapping", "Content pillars", "Monthly priorities"] },
      { slug: "instagram-management", title: "Instagram Management", summary: "Feed, reels, stories and replies kept consistent — planned, edited from your footage and published on schedule.", deliverables: ["Grid & story planning", "Reels workflow", "Comment & DM care", "Monthly review"] },
      { slug: "facebook-management", title: "Facebook Management", summary: "Page posts, updates and community care for the audience that still lives on Facebook.", deliverables: ["Post planning", "Page updates", "Comment monitoring", "Offer posts"] },
      { slug: "linkedin-management", title: "LinkedIn Management", summary: "Professional presence for founders and firms: profiles, posts and consistent company updates.", deliverables: ["Profile optimisation", "Company page care", "Thought-leadership posts", "Engagement basics"] },
      { slug: "youtube-shorts-management", title: "YouTube Shorts Management", summary: "Short-form verticals planned, edited from your footage, captioned and scheduled week after week.", deliverables: ["Shorts calendar", "Hook-first editing", "Captions & titles", "Scheduling"] },
      { slug: "motion-graphics", title: "Motion Graphics", summary: "Animated logo stings, offer animations and explainer snippets that make static posts move.", deliverables: ["Logo animation", "Offer animations", "Lower-thirds & titles", "Export presets"] },
      { slug: "captions-and-subtitles", title: "Captions & Subtitles", summary: "Accurate, readable burnt-in captions and subtitle files — most social video is watched on mute.", deliverables: ["Caption timing & style", "Subtitle files", "Accessibility basics", "Platform-safe placement"] },
      { slug: "thumbnail-creation", title: "Thumbnail Creation", summary: "Scroll-stopping covers for reels, Shorts and videos, designed as one consistent, recognisable set.", deliverables: ["Hook-led design", "Face & text hierarchy", "Set consistency", "Variant options"] },
      { slug: "caption-writing", title: "Caption Writing", summary: "Captions that say something useful: offer, story and a clear next step — in your brand's voice.", deliverables: ["Hook + value structure", "Call-to-action care", "Hashtag pairing", "Tone matching"] },
      { slug: "hashtag-and-keyword-research", title: "Hashtag & Keyword Research", summary: "Research-backed hashtag sets and keywords per platform, refreshed as trends and search behaviour change.", deliverables: ["Per-platform sets", "Competitor review", "Refresh cycle", "Usage guidance"] },
      { slug: "performance-reporting", title: "Monthly Performance Reporting", summary: "A plain-language monthly report: what was published, what performed, and what changes next month.", deliverables: ["Published-content log", "Performance summary", "Next-month plan", "Review call"] },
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
    accent: "gold",
    capabilities: [
      { slug: "local-seo", title: "Local SEO", summary: "Being found by nearby customers searching for what you do, where you do it.", deliverables: ["Local keyword planning", "On-page localisation", "Citation basics", "Review process setup"] },
      { slug: "keyword-research", title: "Keyword Research", summary: "The phrases your customers actually search — mapped to pages, so content answers real intent.", deliverables: ["Search-term discovery", "Intent grouping", "Page mapping", "Priority list"] },
      { slug: "google-maps-visibility", title: "Google Maps Visibility", summary: "Category, location and review signals tuned so nearby searchers find you on Maps, not just the web.", deliverables: ["Category & location signals", "Photo freshness", "Review discipline", "Local landing alignment"] },
      { slug: "search-console-management", title: "Search Console Management", summary: "Indexing, coverage and query performance monitored in Search Console — problems noticed early, fixed properly.", deliverables: ["Property setup & verification", "Index & coverage checks", "Query performance review", "Issue tracking"] },
      { slug: "landing-page-optimization", title: "Landing Page Optimization", summary: "Campaign pages sharpened around one promise and one action — headline, proof and form working together.", deliverables: ["Message-match review", "Headline & CTA passes", "Form friction fixes", "Trust placement"] },
      { slug: "conversion-tracking", title: "Conversion Tracking", summary: "Calls, forms and WhatsApp taps measured properly, so spend is judged on enquiries — not clicks.", deliverables: ["Goal & event setup", "Call/WhatsApp tracking", "Cross-platform tags", "Verification checks"] },
      { slug: "retargeting", title: "Retargeting", summary: "Follow-up ads for people who visited but didn't enquire — respectful frequency, clear offers.", deliverables: ["Audience setup", "Creative variants", "Frequency care", "Exclusion hygiene"] },
      { slug: "reputation-management", title: "Reputation Management", summary: "Genuine review habits: asking happy customers, responding to every review, and fixing the causes of bad ones.", deliverables: ["Review-request flows", "Response drafting", "Pattern reporting", "Profile hygiene"] },
      { slug: "boosted-posts", title: "Boosted Posts", summary: "Your best-performing organic posts, promoted carefully to nearby audiences who resemble your current customers.", deliverables: ["Post performance review", "Audience & budget setup", "Boost management", "Results reporting"] },
      { slug: "technical-seo", title: "Technical SEO", summary: "Site speed, structure and crawlability fixes that help search engines understand your pages.", deliverables: ["Technical audit", "Fix implementation", "Schema basics", "Indexing care"] },
      { slug: "on-page-seo", title: "On-Page SEO", summary: "Titles, headings and content structured around real search intent — readable for humans first.", deliverables: ["Keyword mapping", "Meta writing", "Internal linking", "Content refresh"] },
      { slug: "google-business-profile", title: "Google Business Profile Management", summary: "Your profile kept accurate, active and review-aware — the closest thing to a digital storefront.", deliverables: ["Profile optimisation", "Photo & post updates", "Review monitoring", "Q&A care"] },
      { slug: "meta-ads", title: "Meta Ads", summary: "Facebook and Instagram campaigns built around enquiry quality, with creative testing built in.", deliverables: ["Campaign setup", "Audience targeting", "Creative testing", "Budget management", "Campaign monitoring", "Performance analysis"] },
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
