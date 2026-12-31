-- Managed By Luna — Phase 2 seed (generated from verified Phase 1 data in src/data/)
-- Idempotent: safe to re-run. Run AFTER 20260101000001_phase2_schema.sql.
begin;

-- Portfolio categories (database-driven filters for /work)
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('Websites', 'websites', '', 0, true)
     on conflict (slug) do nothing;
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('Apps & Software', 'apps-software', '', 1, true)
     on conflict (slug) do nothing;
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('AI & Automation', 'ai-automation', '', 2, true)
     on conflict (slug) do nothing;
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('Social Media', 'social-media', '', 3, true)
     on conflict (slug) do nothing;
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('Video Editing', 'video-editing', '', 4, true)
     on conflict (slug) do nothing;
insert into public.portfolio_categories (name, slug, description, sort_order, is_active)
     values ('Branding & Design', 'branding-design', '', 5, true)
     on conflict (slug) do nothing;

-- Service departments (4) and services (40)
insert into public.service_departments (slug, name, short_name, title, strapline, description, accent, status, sort_order)
     values ('luna-digital', 'LUNA DIGITAL', 'Digital', 'Digital Development', 'Websites, applications and business systems — designed around your identity, engineered to perform.', 'Luna Digital designs and builds the platforms your business runs on: premium websites, e-commerce, web and mobile applications, dashboards, CRMs and booking systems. Every build starts from your brand and ends with something maintainable.', 'gold', 'published', 0)
     on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'business-website-development', 'Business Website Development', 'A complete, custom website that presents your business professionally — services, proof points and a clear path to enquiry.', ARRAY['Custom design system', 'Responsive build', 'Service & contact structure', 'SEO-ready foundations']::text[], 'published', 0
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'landing-pages', 'Landing Pages', 'Focused single-purpose pages built around one offer, campaign or conversion goal — no distractions, one clear next step.', ARRAY['Offer-led layout', 'Enquiry form integration', 'Mobile-first design', 'Analytics tagging']::text[], 'published', 1
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'e-commerce', 'E-commerce', 'Online stores that make products easy to browse, trust and buy — from catalogues to checkout and order basics.', ARRAY['Product catalogue', 'Cart & checkout', 'Payment integration', 'Order management basics']::text[], 'published', 2
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'web-applications', 'Web Applications', 'Custom web apps for operations you currently run in spreadsheets, chats and scattered tools.', ARRAY['Custom workflows', 'User roles & permissions', 'Data dashboards', 'Third-party integrations']::text[], 'published', 3
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'mobile-applications', 'Mobile Applications', 'Focused mobile apps for customers or internal teams, designed for everyday repeated use.', ARRAY['iOS/Android-ready build', 'Offline-friendly basics', 'Push-friendly architecture', 'Store preparation support']::text[], 'published', 4
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'admin-dashboards', 'Admin Dashboards', 'One calm place to see records, statuses and activity instead of chasing information across apps.', ARRAY['Overview cards & tables', 'Filters and search', 'Role-based views', 'Exportable reports']::text[], 'published', 5
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'crm-systems', 'CRM Systems', 'A practical customer record system: who enquired, what was promised, and what happens next.', ARRAY['Contact & pipeline views', 'Follow-up reminders', 'Activity history', 'Team assignment']::text[], 'published', 6
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'booking-systems', 'Booking Systems', 'Online booking with schedules, confirmations and reminders that reduce no-shows and back-and-forth.', ARRAY['Calendar & slots', 'Confirmations', 'Reminder workflows', 'Admin approvals']::text[], 'published', 7
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'custom-business-software', 'Custom Business Software', 'Purpose-built internal tools shaped around how your business actually works today.', ARRAY['Requirements workshops', 'Phased delivery', 'Training-friendly UI', 'Documentation']::text[], 'published', 8
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'website-maintenance', 'Website Maintenance', 'Ongoing updates, fixes and small improvements so your website stays fast, secure and current.', ARRAY['Content updates', 'Performance checks', 'Security updates', 'Monthly activity summary']::text[], 'published', 9
       from public.service_departments where slug = 'luna-digital'
       on conflict (slug) do nothing;
insert into public.service_departments (slug, name, short_name, title, strapline, description, accent, status, sort_order)
     values ('luna-automate', 'LUNA AUTOMATE', 'Automate', 'AI & Automation', 'AI assistants and workflow automation that remove repetitive work from your team''s day.', 'Luna Automate connects your existing tools — website, WhatsApp, CRM and calendars — with AI assistants and sensible automations. The goal is never novelty: it is fewer missed enquiries, faster replies and less manual chasing.', 'violet', 'published', 1)
     on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'ai-chatbots', 'AI Chatbots', 'Website and messaging assistants that answer common questions accurately from your own business information.', ARRAY['Knowledge-base answers', 'Friendly handover to a human', 'Branded tone', 'Conversation logging']::text[], 'published', 0
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'ai-business-assistants', 'AI Business Assistants', 'Internal assistants that draft, summarise and search across your documents and messages on demand.', ARRAY['Document Q&A', 'Drafting support', 'Meeting summaries', 'Staff guidance prompts']::text[], 'published', 1
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'whatsapp-automation', 'WhatsApp Automation', 'Structured WhatsApp flows for enquiries, confirmations and follow-ups — with humans in control.', ARRAY['Quick-reply flows', 'Auto acknowledgements', 'Lead capture forms', 'Escalation rules']::text[], 'published', 2
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'crm-automation', 'CRM Automation', 'Automatic field updates, assignments and next-step reminders so your pipeline stays honest.', ARRAY['Lead routing', 'Stage automation', 'Follow-up tasks', 'Pipeline hygiene checks']::text[], 'published', 3
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'lead-management-automation', 'Lead Management Automation', 'Every enquiry captured, acknowledged and queued for follow-up — nothing lost between channels.', ARRAY['Multi-channel capture', 'Instant acknowledgement', 'Priority scoring basics', 'Follow-up queues']::text[], 'published', 4
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'appointment-workflows', 'Appointment Workflows', 'Booking, confirmation, reminder and reschedule flows that run themselves.', ARRAY['Booking capture', 'Reminder sequences', 'Reschedule handling', 'No-show flags']::text[], 'published', 5
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'document-automation', 'Document Automation', 'Templates that generate filled documents from structured inputs — quotes, letters, summaries.', ARRAY['Template design', 'Field mapping', 'Preview & approval', 'File organisation']::text[], 'published', 6
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'reporting-assistants', 'Reporting Assistants', 'Weekly and monthly summaries drafted from your numbers, ready for a human to sense-check.', ARRAY['Automated data pulls', 'Narrative summaries', 'Scheduled delivery', 'Anomaly flags']::text[], 'published', 7
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'custom-ai-integrations', 'Custom AI Integrations', 'Bespoke connections between your tools and AI models, scoped around a real workflow.', ARRAY['Workflow discovery', 'API integration', 'Guardrails & fallbacks', 'Staff training']::text[], 'published', 8
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'internal-business-tools', 'Internal Business Tools', 'Small, focused internal tools — calculators, trackers, approval screens — built for your team only.', ARRAY['Role-based access', 'Fast, simple UI', 'Audit trail basics', 'Ongoing support']::text[], 'published', 9
       from public.service_departments where slug = 'luna-automate'
       on conflict (slug) do nothing;
insert into public.service_departments (slug, name, short_name, title, strapline, description, accent, status, sort_order)
     values ('luna-creative', 'LUNA CREATIVE', 'Creative', 'Creative & Social Media', 'Content strategy, editing and design that keep your brand visible, consistent and credible.', 'Luna Creative plans, produces and manages your social presence: strategy, calendars, reels, posts, carousels, editing and brand identity. Raw phone footage in — polished, on-brand content out.', 'crimson', 'published', 2)
     on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'social-media-management', 'Social Media Management', 'End-to-end management of your profiles: planning, posting, stories, replies and monitoring.', ARRAY['Content calendar', 'Publishing & scheduling', 'Story management', 'Monthly review']::text[], 'published', 0
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'content-strategy', 'Content Strategy', 'A clear plan for what to say, why, and in what order — so every post serves a purpose.', ARRAY['Audience & pillars', 'Topic roadmap', 'Hook & format notes', 'Keyword themes']::text[], 'published', 1
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'reels-editing', 'Reels Editing', 'Raw clips turned into watchable reels: cuts, captions, hooks, music sync and platform formatting.', ARRAY['Edit & transitions', 'Burnt-in subtitles', 'Hook optimisation', 'Cover frames']::text[], 'published', 2
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'video-editing', 'Video Editing', 'Longer-form editing for promotions, testimonials and explainers, cut for attention and comprehension.', ARRAY['Narrative edit', 'Colour correction', 'Sound cleanup', 'Multi-format exports']::text[], 'published', 3
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'graphic-design', 'Graphic Design', 'On-brand graphics for posts, offers, menus and campaigns — designed once, reused everywhere.', ARRAY['Template system', 'Campaign creatives', 'Print-ready files', 'Brand assets']::text[], 'published', 4
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'carousel-design', 'Carousel Design', 'Swipeable educational and storytelling posts structured to be saved and shared.', ARRAY['Slide narrative', 'Consistent layout system', 'Caption pairings', 'Series formats']::text[], 'published', 5
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'content-calendars', 'Content Calendars', 'A visible month-ahead plan your whole team can see and approve without chaos.', ARRAY['30-day planning', 'Approval workflow', 'Asset checklist', 'Deadline tracking']::text[], 'published', 6
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'publishing-and-scheduling', 'Publishing & Scheduling', 'Reliable publishing at sensible times, with captions, hashtags and platform formatting handled.', ARRAY['Scheduling tools setup', 'SEO-focused captions', 'Hashtag strategy', 'Publishing checks']::text[], 'published', 7
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'brand-identity', 'Brand Identity', 'Logos, palettes and type systems that give your business one recognisable face everywhere.', ARRAY['Logo suite', 'Colour & type palette', 'Usage guidelines', 'Asset library']::text[], 'published', 8
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'creative-direction', 'Creative Direction', 'A guiding eye across shoots, content and design so everything feels like one brand, not fragments.', ARRAY['Moodboards & references', 'Shot lists', 'Style guidance', 'Review rounds']::text[], 'published', 9
       from public.service_departments where slug = 'luna-creative'
       on conflict (slug) do nothing;
insert into public.service_departments (slug, name, short_name, title, strapline, description, accent, status, sort_order)
     values ('luna-growth', 'LUNA GROWTH', 'Growth', 'Marketing & Growth', 'SEO, ads and analytics that make your presence findable — and measurable.', 'Luna Growth brings disciplined marketing practice: local and technical SEO, Google Business Profile care, Meta and Google Ads, lead generation and honest reporting. No guaranteed rankings, no viral promises — structured work, clearly reported.', 'electric', 'published', 3)
     on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'local-seo', 'Local SEO', 'Being found by nearby customers searching for what you do, where you do it.', ARRAY['Local keyword planning', 'On-page localisation', 'Citation basics', 'Review process setup']::text[], 'published', 0
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'technical-seo', 'Technical SEO', 'Site speed, structure and crawlability fixes that help search engines understand your pages.', ARRAY['Technical audit', 'Fix implementation', 'Schema basics', 'Indexing care']::text[], 'published', 1
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'on-page-seo', 'On-Page SEO', 'Titles, headings and content structured around real search intent — readable for humans first.', ARRAY['Keyword mapping', 'Meta writing', 'Internal linking', 'Content refresh']::text[], 'published', 2
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'google-business-profile', 'Google Business Profile Management', 'Your profile kept accurate, active and review-aware — the closest thing to a digital storefront.', ARRAY['Profile optimisation', 'Photo & post updates', 'Review monitoring', 'Q&A care']::text[], 'published', 3
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'meta-ads', 'Meta Ads', 'Facebook and Instagram campaigns built around enquiry quality, with creative testing built in.', ARRAY['Campaign setup', 'Audience targeting', 'Creative testing', 'Budget management']::text[], 'published', 4
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'google-ads', 'Google Ads', 'Search-led campaigns for people actively looking — tightly scoped keywords and honest budgets.', ARRAY['Keyword structure', 'Ad copywriting', 'Landing page alignment', 'Bid & budget care']::text[], 'published', 5
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'lead-generation', 'Lead Generation', 'Campaigns and capture systems designed around enquiries you can actually follow up.', ARRAY['Offer & funnel design', 'Capture forms', 'Lead routing', 'Follow-up workflow']::text[], 'published', 6
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'conversion-optimization', 'Conversion Optimization', 'Systematic improvements to pages and flows so more visitors become enquiries.', ARRAY['Funnel review', 'A/B test planning', 'Form optimisation', 'Trust-signal placement']::text[], 'published', 7
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'website-analytics', 'Website Analytics', 'Measurement set up properly, so decisions come from your traffic — not guesses.', ARRAY['GA4 setup', 'Event tracking', 'Goal configuration', 'Dashboard basics']::text[], 'published', 8
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;
insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
       select id, 'marketing-reporting', 'Marketing Reporting', 'Plain-language reports: what ran, what it cost, what came back, what happens next.', ARRAY['Scheduled reports', 'Channel summaries', 'Next-step recommendations', 'Q&A walkthroughs']::text[], 'published', 9
       from public.service_departments where slug = 'luna-growth'
       on conflict (slug) do nothing;

-- Projects (8 verified live case studies, published)
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'URVI', 'urvi', id, 'A live website created for URVI — a visually-led digital presence designed to present work with the same care it asks of its audience.', 'A live website created for URVI — a visually-led digital presence designed to present work with the same care it asks of its audience.', 'Creative Studio', 'https://adi049.github.io/urvi/', ARRAY['Web design', 'Responsive development', 'Visual identity alignment']::text[], true, 'published', 0, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'ANSH MAKEOVERS', 'ansh-makeovers', id, 'A beauty-focused website for Ansh Makeovers, presenting services and portfolio work in a polished, mobile-first experience.', 'A beauty-focused website for Ansh Makeovers, presenting services and portfolio work in a polished, mobile-first experience.', 'Beauty & Makeovers', 'https://anshmakeovers.com/', ARRAY['Beauty website design', 'Portfolio presentation', 'Enquiry pathways']::text[], true, 'published', 1, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select '24SEVEN LIBRARY MANAGEMENT', '24seven-library-management', id, 'A management platform experience for 24Seven Library — structured around members, operations and the everyday administration of a study library.', 'A management platform experience for 24Seven Library — structured around members, operations and the everyday administration of a study library.', 'Education', 'https://24sevenlibrary.in/', ARRAY['Platform interface', 'Management workflows', 'Responsive web app']::text[], true, 'published', 2, now()
     from public.portfolio_categories where slug = 'apps-software'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'SKIN REVITAL', 'skin-revital', id, 'A calm, premium website for Skin Revital in the wellness and aesthetics space — clarity and trust first, decoration second.', 'A calm, premium website for Skin Revital in the wellness and aesthetics space — clarity and trust first, decoration second.', 'Wellness & Aesthetics', 'https://skinrevital.in/', ARRAY['Website design', 'Service presentation', 'Booking enquiry focus']::text[], false, 'published', 3, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select '24SEVEN LIBRARY', '24seven-library', id, 'The public-facing website for 24Seven Library — introducing the library, its membership model and its everyday usefulness to students.', 'The public-facing website for 24Seven Library — introducing the library, its membership model and its everyday usefulness to students.', 'Education', 'https://24sevenlibrary.in/', ARRAY['Public website', 'Information architecture', 'Enquiry & membership flows']::text[], false, 'published', 4, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'THE DENTAL POINT', 'the-dental-point', id, 'A clinic website for The Dental Point — services, trust signals and appointment enquiry presented clearly for patients.', 'A clinic website for The Dental Point — services, trust signals and appointment enquiry presented clearly for patients.', 'Healthcare & Clinics', 'https://thedentalpoint.org/', ARRAY['Clinic website', 'Service pages', 'Appointment enquiry']::text[], false, 'published', 5, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'NEW RPL', 'new-rpl', id, 'An experimental digital experience for New RPL — exploring how far a small brand can push interaction and visual character online.', 'An experimental digital experience for New RPL — exploring how far a small brand can push interaction and visual character online.', 'Digital Brand', 'https://adi049.github.io/newRPL/', ARRAY['Creative web experience', 'Interaction design', 'Visual experiments']::text[], false, 'published', 6, now()
     from public.portfolio_categories where slug = 'branding-design'
     on conflict (slug) do nothing;
insert into public.projects (title, slug, category_id, summary, description, industry, project_url, technologies, featured, status, sort_order, published_at)
     select 'DAMANDEEP KAUR', 'damandeep-kaur', id, 'A personal portfolio website for Damandeep Kaur — a focused presentation of identity, work and presence in a single elegant scroll.', 'A personal portfolio website for Damandeep Kaur — a focused presentation of identity, work and presence in a single elegant scroll.', 'Personal Portfolio', 'https://damandeepkaur.in/', ARRAY['Portfolio design', 'Responsive build', 'Personal branding alignment']::text[], false, 'published', 7, now()
     from public.portfolio_categories where slug = 'websites'
     on conflict (slug) do nothing;

-- Blog categories + posts (6 published insights)
insert into public.blog_categories (name, slug, description, sort_order, is_active)
     values ('Digital Development', 'digital-development', '', 0, true)
     on conflict (slug) do nothing;
insert into public.blog_categories (name, slug, description, sort_order, is_active)
     values ('AI & Automation', 'ai-automation', '', 1, true)
     on conflict (slug) do nothing;
insert into public.blog_categories (name, slug, description, sort_order, is_active)
     values ('Creative', 'creative', '', 2, true)
     on conflict (slug) do nothing;
insert into public.blog_categories (name, slug, description, sort_order, is_active)
     values ('Growth', 'growth', '', 3, true)
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'Your Website Is Your Hardest-Working Employee. Treat It That Way.', 'why-your-website-is-your-hardest-working-employee', 'Your website answers questions at 2 a.m., presents your best work first, and never has a bad day. Here is how to give it the job description it deserves.', '["Every enquiry that reaches you has usually passed a silent audition first: your website. Long before a customer calls, messages or walks in, they have looked you up, scanned your services, and formed an opinion about whether you are organised, current and trustworthy. That opinion is your website doing its job — well or badly.","## The five jobs your website is already doing","Whether you designed it consciously or not, your website performs five roles. It explains what you do in language a stranger can absorb in seconds. It proves you are real — services, people, premises, work. It answers the practical questions (where, when, how much, how to reach you) that would otherwise become repetitive calls. It gives people a clear next step. And it frames your value before price ever enters the conversation.","When any of those jobs is left undone, the cost rarely shows up as an angry phone call. It shows up as silence: the visitor who never enquired, the patient who chose the clinic with clearer timings, the diner who could not find the menu and ate elsewhere.","## Design is not decoration","A common mistake is treating a website as a brochure that happens to be online. Brochures describe; websites transact. The difference is structure: services organised the way customers think about them, proof placed where doubt usually arises, and contact paths that are obvious on a phone in bright sunlight with one thumb free.","This is why we design mobile-first at Luna Digital. Most of your visitors will meet your business on a phone, probably from a search result, probably in a hurry. If the page works beautifully there, it almost always works on larger screens too.","## Keep it maintained, or it quietly stops working","Websites age faster than most owners expect. Prices change, staff change, services evolve — and an out-of-date page tells a worse story than no page at all, because it suggests the business itself is not paying attention. Maintenance is unglamorous: updates, fixes, content refreshes, small improvements. It is also what keeps the hardest-working employee on the job.","- Review your services and timings every quarter","- Replace tired photos with recent work","- Test every form and phone link yourself, monthly","- Keep security and performance updates current","## The takeaway","Treat your website as staff, not stationery. Give it clear responsibilities, keep it updated, and check in on its performance regularly. Do that, and it will keep earning its place — quietly, every single day."]'::jsonb, id, 'Aaditya Kumar', true, 'published', '2026-11-18'::timestamptz
     from public.blog_categories where slug = 'digital-development'
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'AI & Automation That Actually Helps Small Teams', 'automation-that-actually-helps-small-teams', 'Most small businesses don''t need more software — they need fewer dropped balls. A practical guide to automations that earn their keep, and the ones to skip.', '["When a small team talks about automation, the conversation usually starts with tools and ends with disappointment. The order should be reversed: start with the repetitive work that eats the week, then automate only that.","## Start with the dropped balls","In most businesses we meet, the pain is not mysterious. Enquiries arrive on WhatsApp, email, Instagram and phone calls, and follow-up depends on somebody remembering. Appointments go unconfirmed. Reports are rebuilt by hand every month. None of this needs exotic technology — it needs capture, acknowledgement and reminders that do not rely on memory.","## Three automations that pay for themselves","- Instant acknowledgement: every enquiry gets a prompt, accurate reply within seconds, with clear next steps — and a human alerted immediately.","- Lead capture into one queue: website forms, chat and social enquiries land in one place, each with an owner and a next action.","- Appointment workflows: booking, confirmation and polite reminders that reduce no-shows and telephone tag.","None of these replace people. They remove the forgetting, so your team can spend their attention on the conversations that need a human.","## Where AI genuinely helps","AI assistants earn their place when they answer from your own approved information — your services, prices, timings, policies — and hand over to a person the moment a question goes beyond that. Drafting, summarising and searching your own documents are similarly safe, useful jobs. The failures happen when assistants are asked to improvise about your business.","## Where to be careful","Be wary of automation nobody on your team understands, and of any system that cannot show you what it sent. Keep humans in control of sensitive conversations, review logs regularly, and start small: one workflow, working well, beats five half-finished ones.","## The takeaway","Automate the forgetting, not the judgment. Scope one painful, repetitive workflow, build it carefully around your real information, and expand only when it has proven itself. That is automation that actually helps."]'::jsonb, id, 'Anupama Das', false, 'published', '2026-10-27'::timestamptz
     from public.blog_categories where slug = 'ai-automation'
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'From Raw Phone Footage to Ready Content: A System That Holds', 'raw-to-ready-content-system', 'Consistency is the whole game on social media — and it is a production problem, not a motivation problem. The workflow we use to turn raw clips into a month of content.', '["Almost every business we work with has the same raw material: a phone full of photos and video clips, and no time to turn them into anything. The gap between that raw pile and a calm, consistent feed is not talent — it is a system.","## The workflow: raw to ready","- Plan: decide the month''s themes around your services, seasons and offers before anything is shot.","- Collect: shoot in batches. A few focused sessions a month beat daily scrambling.","- Create: edit clips into reels, carve stills into posts and carousels, and keep one consistent visual finish.","- Optimise: captions written for humans but structured for search — clear hooks, relevant keywords, sensible hashtags.","- Publish: schedule at sensible times, then actually show up in the comments.","## Why batching changes everything","Shooting and editing in batches removes the daily decision fatigue that kills most content plans. When Monday''s reel was edited two weeks ago, Tuesday''s bad morning cannot cancel it. Consistency stops depending on mood.","## Hooks, captions and the first two seconds","People decide whether to keep watching almost immediately. A clear visual hook and a caption that opens with the point — not throat-clearing — give your content a fighting chance. Editing is where this happens: the cut before the cut, the frame that earns the swipe.","## The takeaway","Treat content like production, not inspiration. Plan monthly, collect in batches, edit to one finish, publish on schedule, and review what worked. The feed takes care of itself after that — because the system does the remembering."]'::jsonb, id, 'Sanjukta', false, 'published', '2026-10-05'::timestamptz
     from public.blog_categories where slug = 'creative'
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'Local SEO, Without the Jargon', 'local-seo-without-the-jargon', 'When someone nearby searches for what you do, do they find you — correctly? Local SEO is mostly housekeeping done properly. Here is the honest version.', '["Local SEO sounds like a dark art. In practice, for most businesses, it is disciplined housekeeping: making sure every public listing agrees with reality, and that your website answers the questions local searchers actually ask.","## Your Google Business Profile is a storefront","For a clinic, restaurant or salon, the Google profile often gets more attention than the website. Accurate hours, real photos, correct categories and prompt replies to reviews do more than any trick. Neglect shows up instantly — wrong timings send ready customers to your competitor.","## The website''s local job","Your site should make location unambiguous: the areas you serve, where you are, and how to reach you, all in plain text a search engine can read. Service pages that mirror how locals actually phrase their searches — not your internal jargon — earn their keep quietly for years.","## Reviews are a process, not a favour","Happy customers rarely review unprompted. The businesses that collect reviews steadily simply ask, at the right moment, with an easy link. A reply to every review — especially the critical ones — signals a business that pays attention.","- Keep hours, address and phone identical everywhere","- Add fresh photos monthly; remove the ancient ones","- Ask for reviews at the satisfied moment, every time","- Reply to all reviews, briefly and professionally","## What we will not promise","Nobody honest can guarantee a ranking or a deadline. What structured local work does guarantee is that you stop being invisible for fixable reasons — and start compounding the reputation you already earn offline."]'::jsonb, id, 'Aaditya Kumar', false, 'published', '2026-09-14'::timestamptz
     from public.blog_categories where slug = 'growth'
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'Landing Pages That Respect the Click', 'landing-pages-that-convert', 'Someone clicked your ad, your reel or a search result. They have given you about five seconds of goodwill. A landing page''s job is to spend it wisely.', '["A landing page has one job: continue the conversation that a click started. The ad promised something specific; the page must deliver exactly that thing, immediately, or the visitor leaves and the click is wasted.","## One page, one promise, one action","The pages that work are ruthlessly single-minded. One offer. One audience. One next step — book, enquire, call, download. Every extra menu item, sidebar and announcement is a leak in the funnel you paid to fill.","## Structure follows doubt","Good landing pages are organised around the questions a sceptical visitor would ask next: What exactly is this? What does it cost or involve? Why believe you? What happens after I submit? Answer them in that order — proof and clarity before the form, never after.","- Headline that repeats the promise in plain words","- Proof placed where doubt peaks: near the form","- A form that asks only what the next step truly needs","- One obvious button, repeated where attention fades","## Mobile is the landing page","Most clicks arrive from phones, often one-handed and distracted. If the promise, proof and button are not reachable within a thumb''s travel, the page has failed before its content had a chance. Design and test there first.","## The takeaway","Respect the click: match the promise, remove distractions, answer doubt in order, and make the next step effortless. A landing page is not a small homepage — it is a focused argument with a form attached."]'::jsonb, id, 'Anupama Das', false, 'published', '2026-08-23'::timestamptz
     from public.blog_categories where slug = 'digital-development'
     on conflict (slug) do nothing;
insert into public.blog_posts (title, slug, excerpt, body, category_id, author, featured, status, published_at)
     select 'What Good Marketing Reporting Actually Looks Like', 'what-good-reporting-looks-like', 'A report should answer three questions in plain language: what ran, what it cost, and what happens next. Anything else is decoration.', '["Most marketing reports fail the same way: a wall of numbers with no narrative, delivered in a format nobody finished reading. A good report is shorter than that — and far more useful.","## The three questions","Every report worth its fee answers, in plain language: what ran this period, what it cost, and what we recommend next — with the reasoning attached. If a number appears, it should be there because it changes a decision.","## Connect spend to enquiries","Vanity metrics (impressions, reach, followers) describe weather, not results. Anchor reporting to the chain you actually care about: spend → visits → enquiries → appointments or sales. Where the chain breaks, that is where next month''s work belongs.","## Say what did not work","Honest reporting includes the misses. A creative that flopped, an audience that did not convert, a keyword that cost without enquiring — naming these is what separates management from decoration. It is also how budgets get smarter month after month.","- One page of narrative beats twenty screenshots","- Every recommendation tied to an observed result","- Costs shown alongside outcomes, always paired","- Next steps priced and prioritised, not vague","## The takeaway","Demand reporting you can finish reading and act on. If your current reports make your eyes glaze over, the problem is not your attention span — it is the report. Fix the report, and the decisions fix themselves."]'::jsonb, id, 'Anupama Das', false, 'published', '2026-07-30'::timestamptz
     from public.blog_categories where slug = 'growth'
     on conflict (slug) do nothing;

-- FAQs
insert into public.faqs (question, answer, sort_order, is_active)
     select 'What does Managed By Luna actually do?', 'We are one studio covering four departments: Luna Digital (websites, applications and business systems), Luna Automate (AI assistants and workflow automation), Luna Creative (social media, content and editing) and Luna Growth (SEO, ads and analytics). Most clients engage more than one — a website from Digital, content from Creative, and the automation that ties them together.', 0, true
     where not exists (select 1 from public.faqs where question = 'What does Managed By Luna actually do?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'How do we start a project?', 'Begin with Discovery: a conversation about your business, goals and current presence. We then return a clear proposal with scope, sequence and what we need from you. You can start the conversation from the Contact page, by phone, or on WhatsApp.', 1, true
     where not exists (select 1 from public.faqs where question = 'How do we start a project?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'How long does a website take?', 'Timelines depend on scope: a focused business website is measured in weeks, while larger platforms and custom systems are planned in phases. Your proposal will set out milestones honestly, and we flag risks early rather than padding dates quietly.', 2, true
     where not exists (select 1 from public.faqs where question = 'How long does a website take?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'What do your services cost?', 'Costs follow scope — a landing page, a full website, and an automation system are different engagements. Rather than publishing generic price bands that mislead, we scope each project properly during Discovery and propose a fixed, itemised plan. Ongoing services (management, maintenance, campaigns) are agreed monthly with no surprises.', 3, true
     where not exists (select 1 from public.faqs where question = 'What do your services cost?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'Can you work with our existing website or tools?', 'Usually, yes. We regularly build around existing websites, CRMs, calendars and messaging channels. Where a rebuild is cleaner than patching, we will say so plainly and explain why — the recommendation follows the work, not the effort.', 4, true
     where not exists (select 1 from public.faqs where question = 'Can you work with our existing website or tools?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'How does social media management work with you?', 'We plan a monthly calendar (reels, posts, carousels, stories), edit your raw photos and footage into on-brand content, write SEO-conscious captions, publish on schedule, and handle community and inquiry management. You approve the plan; we run the rhythm.', 5, true
     where not exists (select 1 from public.faqs where question = 'How does social media management work with you?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'Do you guarantee rankings, virality or revenue?', 'No — and you should be cautious of anyone who does. We guarantee disciplined work: sound technical foundations, honest targeting, structured content and reporting you can verify. Outcomes depend on your market and execution together; our job is to make yours measurably stronger.', 6, true
     where not exists (select 1 from public.faqs where question = 'Do you guarantee rankings, virality or revenue?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'Will we be able to update things ourselves?', 'Where it makes sense, yes: we build with maintainable structures and walk you through handover. Many clients prefer we handle ongoing updates and content under a support arrangement — either way, nothing is locked behind us.', 7, true
     where not exists (select 1 from public.faqs where question = 'Will we be able to update things ourselves?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'How are automations and AI handled responsibly?', 'Automations are designed with human handover built in: assistants answer from your approved information, escalate what they are unsure about, and never replace your judgment on sensitive matters. You approve the rules before anything goes live.', 8, true
     where not exists (select 1 from public.faqs where question = 'How are automations and AI handled responsibly?');
insert into public.faqs (question, answer, sort_order, is_active)
     select 'What happens after launch?', 'Support: maintenance, updates, content and campaign care, and reporting in plain language. We review what is working, recommend the next sensible step, and keep your presence improving rather than ageing.', 9, true
     where not exists (select 1 from public.faqs where question = 'What happens after launch?');

-- Team members (verified presentation; photos stay in /public/images/team until replaced via Media Library)
insert into public.team_members (slug, name, display_name, roles, credential_line, bio, focus, stack, object_position, epithet, status, sort_order)
     values ('aaditya', 'Aaditya Kumar', 'AADITYA', ARRAY['Frontend Developer', 'Website Maker']::text[], 'B.Tech Student · Footballer', 'The builder behind Luna''s websites — turning brand identity into fast, responsive, carefully finished web experiences. His work pairs frontend craft with the discipline of shipping: clean structure, honest performance and interfaces that hold up on every screen size.', ARRAY['Frontend Development', 'Website Development', 'UI Implementation', 'Creative Web Experiences', 'AI-assisted workflows']::text[], ARRAY['React', 'JavaScript', 'HTML', 'CSS', 'Node.js', 'Python', 'C++', 'SQL', 'Git & GitHub']::text[], '50% 35%', 'The Developer', 'published', 0)
     on conflict (slug) do nothing;
insert into public.team_members (slug, name, display_name, roles, credential_line, bio, focus, stack, object_position, epithet, status, sort_order)
     values ('anupama', 'Anupama Das', 'ANUPAMA', ARRAY['The Creator', 'Strategy Planner']::text[], 'Life Science Student · Kathak Dancer · Kathak Teacher', 'A creative planner who brings strategy, ideas, storytelling and thoughtful direction into the work. Her Kathak practice — as dancer and teacher — is part of the same creative discipline: rhythm, research, intention, and shaping a narrative until it holds.', ARRAY['Creative Strategy', 'Content Planning', 'Storytelling', 'Brand Direction', 'Research & Rhythm']::text[], NULL, '50% 45%', 'The Creator', 'published', 1)
     on conflict (slug) do nothing;
insert into public.team_members (slug, name, display_name, roles, credential_line, bio, focus, stack, object_position, epithet, status, sort_order)
     values ('sanjukta', 'Sanjukta', 'SANJUKTA', ARRAY['Photographer', 'Editor']::text[], 'Photography · Editing · Visual Storytelling', 'She frames light, crop and colour as language — fashion, editorial and motion held inside a single frame. From raw phone footage to a finished reel, her edits are where Luna''s content finds its final shape.', ARRAY['Photography', 'Fashion Photography', 'Photo Editing', 'Video Editing', 'Visual Composition', 'Creative Direction', 'Fashion Content', 'Visual Storytelling']::text[], NULL, '50% 40%', 'The Editor', 'published', 2)
     on conflict (slug) do nothing;

-- Industries (studio guidance pages)
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('clinics-healthcare', 'Clinics & Healthcare Businesses', 'Clinics & Healthcare', 'Patients judge a clinic online long before they walk in. A clear website, a credible Google presence and calm booking flows turn searchers into appointments.', ARRAY['Patients cannot tell services, timings or doctors apart from the website', 'Enquiries arrive across calls, WhatsApp and walk-ins with no record', 'No-shows and reschedules eat the day''s carefully planned slots', 'Empty or outdated Google profile undermines a good offline reputation']::text[], '[{"title":"A website patients can trust","detail":"Services, doctors, timings and directions presented clearly — with enquiry and booking front and centre."},{"title":"Booking with confirmations","detail":"Online booking with automatic confirmations and polite reminders that reduce no-shows."},{"title":"One enquiry inbox","detail":"Website, WhatsApp and profile enquiries captured into one follow-up queue."}]'::jsonb, '[{"label":"Business Website Development","href":"/services/luna-digital/business-website-development"},{"label":"Booking Systems","href":"/services/luna-digital/booking-systems"},{"label":"WhatsApp Automation","href":"/services/luna-automate/whatsapp-automation"},{"label":"Google Business Profile","href":"/services/luna-growth/google-business-profile"}]'::jsonb, ARRAY['Patient discovers clinic on Google →', 'Checks services & timings on the website →', 'Books or WhatsApps →', 'Receives confirmation & reminder →', 'Visits — and can leave a review']::text[], 'electric', 0, true)
     on conflict (slug) do nothing;
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('wellness-beauty', 'Wellness & Beauty Businesses', 'Wellness & Beauty', 'Salons, spas, aesthetic clinics and wellness studios sell transformation — your content has to show it. Portfolio-led websites plus consistent reels and posts keep the calendar filling.', ARRAY['Work lives on personal phones, never organised into a portfolio', 'Posting happens in bursts, then goes silent for weeks', 'Before/after proof and reviews are scattered, so trust is hard to build', 'Offer enquiries get buried in DMs and forgotten']::text[], '[{"title":"Portfolio-first website","detail":"Your best work organised by service, with enquiry buttons where intent is highest."},{"title":"A content rhythm that holds","detail":"Reels, posts and stories planned monthly and edited from raw footage into on-brand content."},{"title":"DM-to-booking flow","detail":"Structured replies and capture so Instagram interest becomes a booked appointment."}]'::jsonb, '[{"label":"Business Website Development","href":"/services/luna-digital/business-website-development"},{"label":"Reels Editing","href":"/services/luna-creative/reels-editing"},{"label":"Social Media Management","href":"/services/luna-creative/social-media-management"},{"label":"Local SEO","href":"/services/luna-growth/local-seo"}]'::jsonb, ARRAY['Client sends raw clips →', 'Luna edits into reels & posts →', 'Scheduled with captions & hashtags →', 'Enquiries captured →', 'Booked and reminded automatically']::text[], 'crimson', 1, true)
     on conflict (slug) do nothing;
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('coaching-education', 'Coaching & Education Businesses', 'Coaching & Education', 'Coaches, institutes and educators need credibility, easy discovery and dependable follow-up — from first enquiry to enrolled student or client.', ARRAY['Enquiries from many channels, with slow or inconsistent follow-up', 'No simple system to track who was contacted and what was promised', 'Feeder content (timetables, results, announcements) is hard to keep current', 'Ad spend without a capture-and-follow-up system leaks leads']::text[], '[{"title":"Credibility website","detail":"Programs, faculty, outcomes and FAQs structured so parents and students can decide quickly."},{"title":"Lead pipeline discipline","detail":"Every enquiry logged, acknowledged instantly and queued for follow-up."},{"title":"Content that teaches","detail":"Regular educational content that demonstrates expertise instead of just claiming it."}]'::jsonb, '[{"label":"Landing Pages","href":"/services/luna-digital/landing-pages"},{"label":"CRM Systems","href":"/services/luna-digital/crm-systems"},{"label":"Lead Management Automation","href":"/services/luna-automate/lead-management-automation"},{"label":"Meta Ads","href":"/services/luna-growth/meta-ads"}]'::jsonb, ARRAY['New enquiry arrives →', 'Instant acknowledgement sent →', 'Logged in CRM with owner →', 'Follow-up sequence runs →', 'Enrolment tracked to closure']::text[], 'gold', 2, true)
     on conflict (slug) do nothing;
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('restaurants-hospitality', 'Restaurants & Hospitality', 'Restaurants & Hospitality', 'Menus, ambience and offers decide where people eat tonight. Fast, beautiful pages and an active content rhythm keep tables full and takeaway flowing.', ARRAY['Menu exists only as a blurry photo, outdated prices included', 'Google profile shows wrong hours or no photos', 'Offers announced once, then forgotten — no rhythm, no recall', 'Reservations and takeaway requests scattered across calls and chats']::text[], '[{"title":"A page that sells the evening","detail":"Menus, gallery, offers and directions in one fast mobile page — exactly what hungry searchers need."},{"title":"Living Google profile","detail":"Fresh photos, correct hours and review replies that lift local search confidence."},{"title":"Content calendar for offers","detail":"Weekly specials, festive menus and behind-the-pass content, planned and published for you."}]'::jsonb, '[{"label":"Business Website Development","href":"/services/luna-digital/business-website-development"},{"label":"Google Business Profile","href":"/services/luna-growth/google-business-profile"},{"label":"Content Calendars","href":"/services/luna-creative/content-calendars"},{"label":"Graphic Design","href":"/services/luna-creative/graphic-design"}]'::jsonb, ARRAY['Diner searches nearby →', 'Sees menu, photos & reviews →', 'Books or orders →', 'Gets confirmation →', 'Returns for the next offer']::text[], 'crimson', 3, true)
     on conflict (slug) do nothing;
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('photography-creative', 'Photography & Creative Businesses', 'Photography & Creative', 'Your portfolio is your pitch. A gallery-led website, disciplined editing and a social rhythm that shows process — not just outcomes — win the better briefs.', ARRAY['Best work buried in social feeds, with no owned portfolio', 'Enquiries are vague because packages are unclear', 'Editing backlog grows faster than delivery', 'Personal brand and business brand blur into one confusing presence']::text[], '[{"title":"Gallery-first portfolio","detail":"Curated collections with package clarity, so serious clients arrive pre-sold."},{"title":"Editing support that scales","detail":"Reels and galleries edited to a consistent finish while you shoot the next brief."},{"title":"Process content","detail":"Behind-the-scenes storytelling that justifies premium pricing."}]'::jsonb, '[{"label":"Business Website Development","href":"/services/luna-digital/business-website-development"},{"label":"Video Editing","href":"/services/luna-creative/video-editing"},{"label":"Brand Identity","href":"/services/luna-creative/brand-identity"},{"label":"Content Strategy","href":"/services/luna-creative/content-strategy"}]'::jsonb, ARRAY['Client views portfolio →', 'Understands packages →', 'Enquires with date & brief →', 'Booking confirmed →', 'Delivered work feeds the next portfolio update']::text[], 'violet', 4, true)
     on conflict (slug) do nothing;
insert into public.industries (slug, title, short_title, summary, challenges, solutions, recommended_services, workflow, accent, sort_order, is_active)
     values ('general-businesses', 'General Businesses', 'General Businesses', 'Trades, agencies, retailers and service firms all share one need: a credible digital home, findable on Google, with enquiries captured and followed up reliably.', ARRAY['Website outdated, or missing entirely — credibility suffers silently', 'Enquiries depend on who remembers to check every inbox', 'No measurement: money spent on ads with nothing learned', 'Internal tasks repeat manually — quotes, follow-ups, reports']::text[], '[{"title":"The essentials, done properly","detail":"A fast, mobile-first website with the services, proof and contact paths that matter."},{"title":"Automation where it pays","detail":"Enquiry capture, acknowledgements and reminders — the unglamorous work that compounds."},{"title":"Reporting you can act on","detail":"Plain-language monthly reporting tied to your actual channels."}]'::jsonb, '[{"label":"Business Website Development","href":"/services/luna-digital/business-website-development"},{"label":"AI Chatbots","href":"/services/luna-automate/ai-chatbots"},{"label":"Technical SEO","href":"/services/luna-growth/technical-seo"},{"label":"Marketing Reporting","href":"/services/luna-growth/marketing-reporting"}]'::jsonb, ARRAY['Customer finds you on Google →', 'Website answers the essentials →', 'Enquiry captured & acknowledged →', 'Team follows up from one queue →', 'Work delivered, review requested']::text[], 'gold', 5, true)
     on conflict (slug) do nothing;

-- Process steps
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Discovery', 'We start by understanding your business properly — what you sell, who it is for, how enquiries arrive today, and what “working” would look like. No templates, no assumptions: a focused conversation and a look at your current presence.', ARRAY['Discovery conversation', 'Current-presence review', 'Goals & constraints noted']::text[], 0, true
     where not exists (select 1 from public.process_steps where title = 'Discovery');
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Strategy', 'Discovery becomes a plan: scope, structure, content needs and a realistic sequence of work. You see exactly what will be built or managed, in what order, and what we need from you at each point.', ARRAY['Proposal & scope', 'Content/structure plan', 'Timeline & milestones']::text[], 1, true
     where not exists (select 1 from public.process_steps where title = 'Strategy');
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Design', 'Identity-led design means your brand leads the interface — typography, colour, imagery and layout composed as one system. You review real screens, not moodboard words, before anything is built.', ARRAY['Homepage & key screens', 'Design system tokens', 'Review & refinement round']::text[], 2, true
     where not exists (select 1 from public.process_steps where title = 'Design');
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Development', 'Design becomes a fast, responsive build. Websites and systems are engineered mobile-first, accessible by default, and connected to the tools your team already uses where automation is part of the brief.', ARRAY['Responsive build', 'Integrations & automation', 'Content loading', 'Staging review']::text[], 3, true
     where not exists (select 1 from public.process_steps where title = 'Development');
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Launch', 'We test across devices, check forms and links end-to-end, configure measurement, and go live deliberately — then confirm everything still works in the real world, not just in staging.', ARRAY['Cross-device testing', 'Analytics configured', 'Go-live checks', 'Handover walkthrough']::text[], 4, true
     where not exists (select 1 from public.process_steps where title = 'Launch');
insert into public.process_steps (title, detail, deliverables, sort_order, is_active)
     select 'Support', 'A launch is the start, not the finish. Maintenance, content updates, campaign care and plain-language reporting keep your presence improving month after month — with a human on the other end of the line.', ARRAY['Maintenance & updates', 'Content/platform care', 'Monthly reporting', 'Next-step planning']::text[], 5, true
     where not exists (select 1 from public.process_steps where title = 'Support');

-- Site settings (id = 1; verified contact details, socials intentionally NULL until official URLs are added)
insert into public.site_settings (id, phone_display, phone_tel, whatsapp, email, description, footer_note, instagram, facebook, linkedin, x, youtube)
   values (1, '+91 93118 57277', '+919311857277', 'https://wa.me/919311857277', 'managedbyluna@gmail.com', 'Managed By Luna creates premium websites, manages social media, develops creative content and supports digital growth for modern businesses.', 'Creative digital presence. Quietly precise.', NULL, NULL, NULL, NULL, NULL)
   on conflict (id) do nothing;

commit;
