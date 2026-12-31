-- Managed By Luna — Final completion: department accent correction + full service catalogue
-- ---------------------------------------------------------------------------
-- * Corrects department accents to the locked brand mapping:
--   Luna Digital = electric, Luna Automate = violet,
--   Luna Creative = crimson, Luna Growth = gold.
-- * Inserts the 28 capabilities added after the Phase 2 seed (68 total),
--   idempotently (ON CONFLICT DO NOTHING; safe to re-run).
-- No existing rows are modified besides the two accent values above;
-- no records are deleted.

update public.service_departments set accent = 'electric' where slug = 'luna-digital';
update public.service_departments set accent = 'gold' where slug = 'luna-growth';

-- Creative honesty clarification: editing/management works from client-provided
-- footage; no in-house shooting is advertised.
update public.service_departments
set description = 'Luna Creative plans, edits and manages your social presence: strategy, calendars, reels, posts, carousels, editing and brand identity. We work from footage you provide — phone videos, product photos and clips you already have — and turn them into polished, on-brand content. Shooting is not part of the standard service; if you need a shoot day arranged, we will discuss realistic options with you during Discovery rather than promise production we do not control.'
where slug = 'luna-creative';

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'corporate-websites', 'Corporate Websites', 'Structured, credible websites for established companies — department pages, leadership profiles and document sections included.', array['Multi-section architecture', 'Team & leadership pages', 'Careers & document sections', 'Governance-ready structure'], 'published', 10
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'website-redesign', 'Website Redesign', 'Your existing website, rebuilt properly: keep what works, fix how it looks, loads and converts.', array['Content & SEO audit', 'New design system', 'Redirect & URL care', 'Launch migration checklist'], 'published', 11
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'saas-platforms', 'SaaS Platforms', 'Subscription software products with accounts, billing basics and the admin tooling to run them day to day.', array['User onboarding flows', 'Plans & billing integration', 'Admin console', 'Usage instrumentation'], 'published', 12
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'client-portals', 'Client Portals', 'Secure customer areas for documents, orders, bookings and support — less email ping-pong for everyone.', array['Secure login areas', 'Document & order views', 'Message threads', 'Access logging basics'], 'published', 13
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'management-software', 'Management Software', 'Operations software for libraries, clinics, institutes and teams — records, schedules and reports in one place.', array['Record management', 'Scheduling & registers', 'Reports & exports', 'Staff roles & permissions'], 'published', 14
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'website-optimization', 'Website Optimization', 'Speed, clarity and conversion fixes for a live website — measured before and after, not guessed.', array['Performance audit', 'Speed fixes', 'Page clarity passes', 'Before/after reporting'], 'published', 15
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'ai-customer-support', 'AI Customer Support Systems', 'Support assistants that answer routine questions instantly and hand over to a human with the full conversation context.', array['Instant routine answers', 'Human handover with context', 'Escalation rules', 'Quality review'], 'published', 10
from public.service_departments d where d.slug = 'luna-automate'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'ai-lead-qualification', 'AI Lead Qualification', 'Enquiries assessed against your criteria the moment they arrive, so your team follows up the right ones first.', array['Qualification criteria setup', 'Instant acknowledgement', 'Priority routing', 'Human review queues'], 'published', 11
from public.service_departments d where d.slug = 'luna-automate'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'telegram-automation', 'Telegram Automation', 'Owner alerts, lead notifications and simple management flows inside Telegram — the same control-center pattern this website itself uses.', array['Instant lead alerts', 'Command menus', 'Approval flows', 'Activity summaries'], 'published', 12
from public.service_departments d where d.slug = 'luna-automate'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'email-workflows', 'Email Workflows', 'Acknowledgements, reminders and follow-ups sent in sequence — with send rules your team controls.', array['Enquiry acknowledgements', 'Reminder sequences', 'Follow-up cadence', 'Template care'], 'published', 13
from public.service_departments d where d.slug = 'luna-automate'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'social-media-strategy', 'Social Media Strategy', 'A platform-by-platform plan: where your customers are, what each channel is for, and how success is judged.', array['Channel roles & goals', 'Audience mapping', 'Content pillars', 'Monthly priorities'], 'published', 10
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'instagram-management', 'Instagram Management', 'Feed, reels, stories and replies kept consistent — planned, edited from your footage and published on schedule.', array['Grid & story planning', 'Reels workflow', 'Comment & DM care', 'Monthly review'], 'published', 11
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'facebook-management', 'Facebook Management', 'Page posts, updates and community care for the audience that still lives on Facebook.', array['Post planning', 'Page updates', 'Comment monitoring', 'Offer posts'], 'published', 12
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'linkedin-management', 'LinkedIn Management', 'Professional presence for founders and firms: profiles, posts and consistent company updates.', array['Profile optimisation', 'Company page care', 'Thought-leadership posts', 'Engagement basics'], 'published', 13
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'youtube-shorts-management', 'YouTube Shorts Management', 'Short-form verticals planned, edited from your footage, captioned and scheduled week after week.', array['Shorts calendar', 'Hook-first editing', 'Captions & titles', 'Scheduling'], 'published', 14
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'motion-graphics', 'Motion Graphics', 'Animated logo stings, offer animations and explainer snippets that make static posts move.', array['Logo animation', 'Offer animations', 'Lower-thirds & titles', 'Export presets'], 'published', 15
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'captions-and-subtitles', 'Captions & Subtitles', 'Accurate, readable burnt-in captions and subtitle files — most social video is watched on mute.', array['Caption timing & style', 'Subtitle files', 'Accessibility basics', 'Platform-safe placement'], 'published', 16
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'thumbnail-creation', 'Thumbnail Creation', 'Scroll-stopping covers for reels, Shorts and videos, designed as one consistent, recognisable set.', array['Hook-led design', 'Face & text hierarchy', 'Set consistency', 'Variant options'], 'published', 17
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'caption-writing', 'Caption Writing', 'Captions that say something useful: offer, story and a clear next step — in your brand''s voice.', array['Hook + value structure', 'Call-to-action care', 'Hashtag pairing', 'Tone matching'], 'published', 18
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'hashtag-and-keyword-research', 'Hashtag & Keyword Research', 'Research-backed hashtag sets and keywords per platform, refreshed as trends and search behaviour change.', array['Per-platform sets', 'Competitor review', 'Refresh cycle', 'Usage guidance'], 'published', 19
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'performance-reporting', 'Monthly Performance Reporting', 'A plain-language monthly report: what was published, what performed, and what changes next month.', array['Published-content log', 'Performance summary', 'Next-month plan', 'Review call'], 'published', 20
from public.service_departments d where d.slug = 'luna-creative'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'keyword-research', 'Keyword Research', 'The phrases your customers actually search — mapped to pages, so content answers real intent.', array['Search-term discovery', 'Intent grouping', 'Page mapping', 'Priority list'], 'published', 10
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'google-maps-visibility', 'Google Maps Visibility', 'Category, location and review signals tuned so nearby searchers find you on Maps, not just the web.', array['Category & location signals', 'Photo freshness', 'Review discipline', 'Local landing alignment'], 'published', 11
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'search-console-management', 'Search Console Management', 'Indexing, coverage and query performance monitored in Search Console — problems noticed early, fixed properly.', array['Property setup & verification', 'Index & coverage checks', 'Query performance review', 'Issue tracking'], 'published', 12
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'landing-page-optimization', 'Landing Page Optimization', 'Campaign pages sharpened around one promise and one action — headline, proof and form working together.', array['Message-match review', 'Headline & CTA passes', 'Form friction fixes', 'Trust placement'], 'published', 13
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'conversion-tracking', 'Conversion Tracking', 'Calls, forms and WhatsApp taps measured properly, so spend is judged on enquiries — not clicks.', array['Goal & event setup', 'Call/WhatsApp tracking', 'Cross-platform tags', 'Verification checks'], 'published', 14
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'retargeting', 'Retargeting', 'Follow-up ads for people who visited but didn''t enquire — respectful frequency, clear offers.', array['Audience setup', 'Creative variants', 'Frequency care', 'Exclusion hygiene'], 'published', 15
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'reputation-management', 'Reputation Management', 'Genuine review habits: asking happy customers, responding to every review, and fixing the causes of bad ones.', array['Review-request flows', 'Response drafting', 'Pattern reporting', 'Profile hygiene'], 'published', 16
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;
