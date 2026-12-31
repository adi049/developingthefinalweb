import type { Industry } from "@/lib/types";

/**
 * Industry guidance describes typical challenges and the Luna services that
 * address them. It does NOT claim any solution is deployed for a named
 * client (brief §10).
 */
export const INDUSTRIES: Industry[] = [
  {
    slug: "clinics-healthcare",
    title: "Clinics & Healthcare Businesses",
    shortTitle: "Clinics & Healthcare",
    summary:
      "Patients judge a clinic online long before they walk in. A clear website, a credible Google presence and calm booking flows turn searchers into appointments.",
    challenges: [
      "Patients cannot tell services, timings or doctors apart from the website",
      "Enquiries arrive across calls, WhatsApp and walk-ins with no record",
      "No-shows and reschedules eat the day's carefully planned slots",
      "Empty or outdated Google profile undermines a good offline reputation",
    ],
    solutions: [
      { title: "A website patients can trust", detail: "Services, doctors, timings and directions presented clearly — with enquiry and booking front and centre." },
      { title: "Booking with confirmations", detail: "Online booking with automatic confirmations and polite reminders that reduce no-shows." },
      { title: "One enquiry inbox", detail: "Website, WhatsApp and profile enquiries captured into one follow-up queue." },
    ],
    recommendedServices: [
      { label: "Business Website Development", href: "/services/luna-digital/business-website-development" },
      { label: "Booking Systems", href: "/services/luna-digital/booking-systems" },
      { label: "WhatsApp Automation", href: "/services/luna-automate/whatsapp-automation" },
      { label: "Google Business Profile", href: "/services/luna-growth/google-business-profile" },
    ],
    workflow: ["Patient discovers clinic on Google →", "Checks services & timings on the website →", "Books or WhatsApps →", "Receives confirmation & reminder →", "Visits — and can leave a review"],
    accent: "electric",
  },
  {
    slug: "wellness-beauty",
    title: "Wellness & Beauty Businesses",
    shortTitle: "Wellness & Beauty",
    summary:
      "Salons, spas, aesthetic clinics and wellness studios sell transformation — your content has to show it. Portfolio-led websites plus consistent reels and posts keep the calendar filling.",
    challenges: [
      "Work lives on personal phones, never organised into a portfolio",
      "Posting happens in bursts, then goes silent for weeks",
      "Before/after proof and reviews are scattered, so trust is hard to build",
      "Offer enquiries get buried in DMs and forgotten",
    ],
    solutions: [
      { title: "Portfolio-first website", detail: "Your best work organised by service, with enquiry buttons where intent is highest." },
      { title: "A content rhythm that holds", detail: "Reels, posts and stories planned monthly and edited from raw footage into on-brand content." },
      { title: "DM-to-booking flow", detail: "Structured replies and capture so Instagram interest becomes a booked appointment." },
    ],
    recommendedServices: [
      { label: "Business Website Development", href: "/services/luna-digital/business-website-development" },
      { label: "Reels Editing", href: "/services/luna-creative/reels-editing" },
      { label: "Social Media Management", href: "/services/luna-creative/social-media-management" },
      { label: "Local SEO", href: "/services/luna-growth/local-seo" },
    ],
    workflow: ["Client sends raw clips →", "Luna edits into reels & posts →", "Scheduled with captions & hashtags →", "Enquiries captured →", "Booked and reminded automatically"],
    accent: "crimson",
  },
  {
    slug: "coaching-education",
    title: "Coaching & Education Businesses",
    shortTitle: "Coaching & Education",
    summary:
      "Coaches, institutes and educators need credibility, easy discovery and dependable follow-up — from first enquiry to enrolled student or client.",
    challenges: [
      "Enquiries from many channels, with slow or inconsistent follow-up",
      "No simple system to track who was contacted and what was promised",
      "Feeder content (timetables, results, announcements) is hard to keep current",
      "Ad spend without a capture-and-follow-up system leaks leads",
    ],
    solutions: [
      { title: "Credibility website", detail: "Programs, faculty, outcomes and FAQs structured so parents and students can decide quickly." },
      { title: "Lead pipeline discipline", detail: "Every enquiry logged, acknowledged instantly and queued for follow-up." },
      { title: "Content that teaches", detail: "Regular educational content that demonstrates expertise instead of just claiming it." },
    ],
    recommendedServices: [
      { label: "Landing Pages", href: "/services/luna-digital/landing-pages" },
      { label: "CRM Systems", href: "/services/luna-digital/crm-systems" },
      { label: "Lead Management Automation", href: "/services/luna-automate/lead-management-automation" },
      { label: "Meta Ads", href: "/services/luna-growth/meta-ads" },
    ],
    workflow: ["New enquiry arrives →", "Instant acknowledgement sent →", "Logged in CRM with owner →", "Follow-up sequence runs →", "Enrolment tracked to closure"],
    accent: "gold",
  },
  {
    slug: "restaurants-hospitality",
    title: "Restaurants & Hospitality",
    shortTitle: "Restaurants & Hospitality",
    summary:
      "Menus, ambience and offers decide where people eat tonight. Fast, beautiful pages and an active content rhythm keep tables full and takeaway flowing.",
    challenges: [
      "Menu exists only as a blurry photo, outdated prices included",
      "Google profile shows wrong hours or no photos",
      "Offers announced once, then forgotten — no rhythm, no recall",
      "Reservations and takeaway requests scattered across calls and chats",
    ],
    solutions: [
      { title: "A page that sells the evening", detail: "Menus, gallery, offers and directions in one fast mobile page — exactly what hungry searchers need." },
      { title: "Living Google profile", detail: "Fresh photos, correct hours and review replies that lift local search confidence." },
      { title: "Content calendar for offers", detail: "Weekly specials, festive menus and behind-the-pass content, planned and published for you." },
    ],
    recommendedServices: [
      { label: "Business Website Development", href: "/services/luna-digital/business-website-development" },
      { label: "Google Business Profile", href: "/services/luna-growth/google-business-profile" },
      { label: "Content Calendars", href: "/services/luna-creative/content-calendars" },
      { label: "Graphic Design", href: "/services/luna-creative/graphic-design" },
    ],
    workflow: ["Diner searches nearby →", "Sees menu, photos & reviews →", "Books or orders →", "Gets confirmation →", "Returns for the next offer"],
    accent: "crimson",
  },
  {
    slug: "photography-creative",
    title: "Photography & Creative Businesses",
    shortTitle: "Photography & Creative",
    summary:
      "Your portfolio is your pitch. A gallery-led website, disciplined editing and a social rhythm that shows process — not just outcomes — win the better briefs.",
    challenges: [
      "Best work buried in social feeds, with no owned portfolio",
      "Enquiries are vague because packages are unclear",
      "Editing backlog grows faster than delivery",
      "Personal brand and business brand blur into one confusing presence",
    ],
    solutions: [
      { title: "Gallery-first portfolio", detail: "Curated collections with package clarity, so serious clients arrive pre-sold." },
      { title: "Editing support that scales", detail: "Reels and galleries edited to a consistent finish while you shoot the next brief." },
      { title: "Process content", detail: "Behind-the-scenes storytelling that justifies premium pricing." },
    ],
    recommendedServices: [
      { label: "Business Website Development", href: "/services/luna-digital/business-website-development" },
      { label: "Video Editing", href: "/services/luna-creative/video-editing" },
      { label: "Brand Identity", href: "/services/luna-creative/brand-identity" },
      { label: "Content Strategy", href: "/services/luna-creative/content-strategy" },
    ],
    workflow: ["Client views portfolio →", "Understands packages →", "Enquires with date & brief →", "Booking confirmed →", "Delivered work feeds the next portfolio update"],
    accent: "violet",
  },
  {
    slug: "general-businesses",
    title: "General Businesses",
    shortTitle: "General Businesses",
    summary:
      "Trades, agencies, retailers and service firms all share one need: a credible digital home, findable on Google, with enquiries captured and followed up reliably.",
    challenges: [
      "Website outdated, or missing entirely — credibility suffers silently",
      "Enquiries depend on who remembers to check every inbox",
      "No measurement: money spent on ads with nothing learned",
      "Internal tasks repeat manually — quotes, follow-ups, reports",
    ],
    solutions: [
      { title: "The essentials, done properly", detail: "A fast, mobile-first website with the services, proof and contact paths that matter." },
      { title: "Automation where it pays", detail: "Enquiry capture, acknowledgements and reminders — the unglamorous work that compounds." },
      { title: "Reporting you can act on", detail: "Plain-language monthly reporting tied to your actual channels." },
    ],
    recommendedServices: [
      { label: "Business Website Development", href: "/services/luna-digital/business-website-development" },
      { label: "AI Chatbots", href: "/services/luna-automate/ai-chatbots" },
      { label: "Technical SEO", href: "/services/luna-growth/technical-seo" },
      { label: "Marketing Reporting", href: "/services/luna-growth/marketing-reporting" },
    ],
    workflow: ["Customer finds you on Google →", "Website answers the essentials →", "Enquiry captured & acknowledged →", "Team follows up from one queue →", "Work delivered, review requested"],
    accent: "gold",
  },
];

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}
