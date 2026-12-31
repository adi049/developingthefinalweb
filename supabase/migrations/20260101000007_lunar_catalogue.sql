-- Managed By Luna — Lunar Experience: legacy catalogue completion + verified copy sharpening
-- ---------------------------------------------------------------------------
-- * Adds the legacy website-type services (Luxury, Classic, Aesthetic,
--   Portfolio, Creative) to Luna Digital and Boosted Posts to Luna Growth,
--   migrated from the reference site's verified data (see ASSET_CREDITS.md).
-- * Enriches Social Media Management (sample weekly rhythm presented as a
--   tailored sample, never a guarantee; Plan→Collect→Create→Optimize→Publish→
--   Analyze workflow) and Meta Ads (monitoring + performance analysis).
-- * Sharpens two project records from live verification (URVI makeup studio
--   site; 24Seven platform framing). No records deleted; inserts idempotent.

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'luxury-websites', 'Luxury Websites', 'High-end visual experiences focused on premium brand positioning — restraint, space and flawless detail.', array['Editorial art direction', 'Premium typography & pacing', 'Concierge enquiry pathways', 'Detail-level polish passes'], 'published', 16
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'classic-websites', 'Classic Websites', 'Elegant, clean and timeless layouts for businesses that prefer a sophisticated, enduring identity.', array['Timeless layout system', 'Refined type & spacing', 'Trust-first structure', 'Easy long-term upkeep'], 'published', 17
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'aesthetic-websites', 'Aesthetic Websites', 'Visually expressive websites built around strong design, photography and branding.', array['Visual-first composition', 'Photography-led sections', 'Brand-aligned styling', 'Gallery & lookbook flows'], 'published', 18
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'portfolio-websites', 'Portfolio Websites', 'Personal and professional portfolios designed to showcase work effectively and win enquiries.', array['Work presentation system', 'Case-study layouts', 'About & credibility sections', 'Enquiry pathways'], 'published', 19
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'creative-websites', 'Creative Websites', 'Experimental, visually distinctive digital experiences for brands that want to be remembered.', array['Concept-led design', 'Motion & interaction design', 'Distinctive page compositions', 'Memorable launch moments'], 'published', 20
from public.service_departments d where d.slug = 'luna-digital'
on conflict (slug) do nothing;

insert into public.services (department_id, slug, title, summary, deliverables, status, sort_order)
select d.id, 'boosted-posts', 'Boosted Posts', 'Your best-performing organic posts, promoted carefully to nearby audiences who resemble your current customers.', array['Post performance review', 'Audience & budget setup', 'Boost management', 'Results reporting'], 'published', 17
from public.service_departments d where d.slug = 'luna-growth'
on conflict (slug) do nothing;

-- Social Media Management: sample rhythm (tailored, not guaranteed) + workflow
update public.services
set summary = 'End-to-end management of your profiles: planning, posting, stories, replies and monitoring. A sample managed rhythm might be three reels, three posts and three carousels a week plus daily stories — always tailored to your platforms and capacity, never a blanket guarantee.', deliverables = array['Content calendar', 'Publishing & scheduling', 'Story management', 'Monthly review', 'Plan → Collect → Create → Optimize → Publish → Analyze workflow']
where slug = 'social-media-management';

-- Meta Ads: monitoring + performance analysis deliverables
update public.services
set deliverables = array['Campaign setup', 'Audience targeting', 'Creative testing', 'Budget management', 'Campaign monitoring', 'Performance analysis']
where slug = 'meta-ads';

-- URVI: verified live makeup-artistry studio & academy website
update public.projects
set industry = 'Makeup Artistry & Academy',
    description = 'A live website for URVI — the online home of a bridal makeup artistry studio and professional academy, presenting looks, training and appointments with editorial care.'
where slug = 'urvi';

-- 24Seven management entry: honest platform framing for the shared live destination
update public.projects
set description = 'The digital platform experience behind 24Seven Library''s online presence — branch plans, membership enquiries and day-to-day member information presented through one live destination.'
where slug = '24seven-library-management';
