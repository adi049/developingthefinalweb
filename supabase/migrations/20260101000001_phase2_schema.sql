-- Managed By Luna — Phase 2 schema
-- Tables, constraints, indexes, updated_at triggers, RLS and storage buckets.
-- Apply with: supabase db push   (or paste into the Supabase SQL editor)
-- Idempotent where practical: safe to re-run on a fresh project.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- is_admin() is defined further below, directly after the admin_profiles
-- table it reads: PostgreSQL validate SQL function bodies at CREATE time,
-- so the table must exist first.

-- updated_at maintenance
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- admin_profiles — the ONLY source of administrator authorization.
-- First admin is bootstrapped manually (Dashboard Auth user + one row here).
-- ---------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'admin' check (role in ('admin')),
  display_name text not null default '',
  created_at  timestamptz not null default now()
);

-- True only when the current JWT belongs to a row in admin_profiles with
-- role = 'admin'. SECURITY DEFINER with a pinned search_path so RLS policies
-- on admin_profiles itself cannot recurse. "Authenticated" alone is NOT admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Services: service_departments + services
-- ---------------------------------------------------------------------------
create table if not exists public.service_departments (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  short_name  text not null default '',
  title       text not null default '',
  strapline   text not null default '',
  description text not null default '',
  accent      text not null default 'gold' check (accent in ('gold', 'crimson', 'violet', 'electric')),
  status      text not null default 'published' check (status in ('draft', 'published', 'archived')),
  sort_order  int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.services (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.service_departments (id) on delete cascade,
  slug          text not null unique,
  title         text not null,
  summary       text not null default '',
  deliverables  text[] not null default '{}',
  status        text not null default 'published' check (status in ('draft', 'published', 'archived')),
  sort_order    int  not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Portfolio categories + projects + project_media
-- ---------------------------------------------------------------------------
create table if not exists public.portfolio_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text not null default '',
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.media_assets (
  id           uuid primary key default gen_random_uuid(),
  title        text not null default '',
  bucket       text not null check (bucket in ('media-private', 'media-public')),
  storage_path text not null,
  public_url   text,
  kind         text not null check (kind in ('image', 'video')),
  mime_type    text not null default 'application/octet-stream',
  file_size    bigint not null default 0,
  width        int,
  height       int,
  alt_text     text not null default '',
  caption      text not null default '',
  status       text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (bucket, storage_path)
);

create table if not exists public.projects (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  slug           text not null unique,
  category_id    uuid references public.portfolio_categories (id) on delete restrict,
  summary        text,
  description    text not null default '',
  industry       text not null default '',
  project_url    text not null check (project_url ~ '^https?://'),
  cover_media_id uuid references public.media_assets (id) on delete set null,
  technologies   text[] not null default '{}',
  featured       boolean not null default false,
  status         text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order     int not null default 0,
  seo_title      text,
  seo_description text,
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.project_media (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  media_id   uuid not null references public.media_assets (id) on delete cascade,
  kind       text not null default 'photo' check (kind in ('cover', 'screenshot', 'photo', 'video')),
  caption    text,
  alt_text   text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, media_id)
);

-- ---------------------------------------------------------------------------
-- Gallery
-- ---------------------------------------------------------------------------
create table if not exists public.gallery_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text not null default '',
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id           uuid primary key default gen_random_uuid(),
  -- slug is generated from the title for admin convenience; deliberately NOT
  -- unique because gallery items are addressed by id in the CMS and have no
  -- public slug route. Duplicate titles must not break saving.
  slug         text not null default '',
  title        text not null,
  description  text not null default '',
  caption      text not null default '',
  alt_text     text not null default '',
  category_id  uuid references public.gallery_categories (id) on delete set null,
  source_type  text not null default 'upload' check (source_type in ('upload', 'external')),
  kind         text not null default 'image' check (kind in ('image', 'video')),
  media_id     uuid references public.media_assets (id) on delete set null,
  external_url text check (external_url is null or external_url ~ '^https?://'),
  featured     boolean not null default false,
  status       text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (
    (source_type = 'external' and external_url is not null)
    or (source_type = 'upload' and media_id is not null)
  )
);

-- ---------------------------------------------------------------------------
-- Inquiries (anonymous INSERT only; administrators manage)
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id                uuid primary key default gen_random_uuid(),
  full_name         text not null,
  email             text not null,
  phone             text not null default '',
  business_name     text,
  service           text not null default '',
  budget_range      text not null default '',
  description       text not null default '',
  preferred_contact text not null default 'whatsapp' check (preferred_contact in ('whatsapp', 'call', 'email')),
  consent           boolean not null default false,
  status            text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'won', 'lost')),
  admin_notes       text not null default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------------
create table if not exists public.blog_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text not null default '',
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  slug           text not null unique,
  excerpt        text not null default '',
  body           jsonb not null default '[]'::jsonb,
  category_id    uuid references public.blog_categories (id) on delete set null,
  author         text not null default '',
  cover_media_id uuid references public.media_assets (id) on delete set null,
  featured       boolean not null default false,
  status         text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  seo_title      text,
  seo_description text,
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- FAQs, team, industries, process steps, settings, activity
-- ---------------------------------------------------------------------------
create table if not exists public.faqs (
  id         uuid primary key default gen_random_uuid(),
  question   text not null,
  answer     text not null,
  sort_order int not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  name           text not null,
  display_name   text not null default '',
  roles          text[] not null default '{}',
  credential_line text not null default '',
  bio            text not null default '',
  focus          text[] not null default '{}',
  stack          text[],
  photo_media_id uuid references public.media_assets (id) on delete set null,
  object_position text not null default '50% 40%',
  epithet        text not null default '',
  status         text not null default 'published' check (status in ('draft', 'published', 'archived')),
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.industries (
  id                    uuid primary key default gen_random_uuid(),
  slug                  text not null unique,
  title                 text not null,
  short_title           text not null default '',
  summary               text not null default '',
  challenges            text[] not null default '{}',
  solutions             jsonb not null default '[]'::jsonb,
  recommended_services  jsonb not null default '[]'::jsonb,
  workflow              text[] not null default '{}',
  accent                text not null default 'gold' check (accent in ('gold', 'crimson', 'violet', 'electric')),
  sort_order            int not null default 0,
  is_active             boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists public.process_steps (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  detail       text not null default '',
  deliverables text[] not null default '{}',
  sort_order   int not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.site_settings (
  id              int primary key default 1 check (id = 1),
  phone_display   text not null default '',
  phone_tel       text not null default '',
  whatsapp        text not null default '',
  email           text not null default '',
  description     text not null default '',
  footer_note     text not null default '',
  instagram       text,
  facebook        text,
  linkedin        text,
  x               text,
  youtube         text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id            uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.admin_profiles (user_id) on delete set null,
  admin_email   text not null default '',
  action        text not null,
  entity_type   text not null default '',
  entity_id     text,
  details       jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes (public queries are status-filtered + ordered; keep them cheap)
-- ---------------------------------------------------------------------------
create index if not exists idx_services_department on public.services (department_id, sort_order);
create index if not exists idx_services_status on public.services (status, sort_order);
create index if not exists idx_departments_status on public.service_departments (status, sort_order);
create index if not exists idx_projects_status_sort on public.projects (status, sort_order, published_at desc);
create index if not exists idx_projects_category on public.projects (category_id);
create index if not exists idx_project_media_project on public.project_media (project_id, sort_order);
create index if not exists idx_media_status_bucket on public.media_assets (status, bucket);
create index if not exists idx_gallery_status_sort on public.gallery_items (status, sort_order);
create index if not exists idx_gallery_category on public.gallery_items (category_id);
create index if not exists idx_gallery_slug on public.gallery_items (slug);
create index if not exists idx_inquiries_status_created on public.inquiries (status, created_at desc);
create index if not exists idx_posts_status_pub on public.blog_posts (status, published_at desc);
create index if not exists idx_posts_category on public.blog_posts (category_id);
create index if not exists idx_faqs_active_sort on public.faqs (is_active, sort_order);
create index if not exists idx_team_status_sort on public.team_members (status, sort_order);
create index if not exists idx_industries_active_sort on public.industries (is_active, sort_order);
create index if not exists idx_process_active_sort on public.process_steps (is_active, sort_order);
create index if not exists idx_activity_created on public.activity_logs (created_at desc);
create index if not exists idx_categories_active_sort on public.portfolio_categories (is_active, sort_order);
create index if not exists idx_gallery_categories_active_sort on public.gallery_categories (is_active, sort_order);
create index if not exists idx_blog_categories_active_sort on public.blog_categories (is_active, sort_order);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'admin_profiles','service_departments','services','portfolio_categories',
    'media_assets','projects','project_media','gallery_categories','gallery_items',
    'inquiries','blog_categories','blog_posts','faqs','team_members',
    'industries','process_steps','site_settings'
  ] loop
    execute format('drop trigger if exists trg_%s_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security — enabled on every exposed table.
-- Pattern: anon reads published/active only; admins (is_admin()) full access;
-- authenticated non-admins get nothing beyond reading their own profile row.
-- ---------------------------------------------------------------------------
alter table public.admin_profiles         enable row level security;
alter table public.service_departments    enable row level security;
alter table public.services               enable row level security;
alter table public.portfolio_categories   enable row level security;
alter table public.media_assets           enable row level security;
alter table public.projects               enable row level security;
alter table public.project_media          enable row level security;
alter table public.gallery_categories     enable row level security;
alter table public.gallery_items          enable row level security;
alter table public.inquiries              enable row level security;
alter table public.blog_categories        enable row level security;
alter table public.blog_posts             enable row level security;
alter table public.faqs                   enable row level security;
alter table public.team_members           enable row level security;
alter table public.industries             enable row level security;
alter table public.process_steps          enable row level security;
alter table public.site_settings          enable row level security;
alter table public.activity_logs          enable row level security;

-- admin_profiles: own-row read (so the app can resolve role), admin full access.
drop policy if exists admin_profiles_select_own on public.admin_profiles;
create policy admin_profiles_select_own on public.admin_profiles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists admin_profiles_admin_all on public.admin_profiles;
create policy admin_profiles_admin_all on public.admin_profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Helper-generating policies per content table would repeat ~15 blocks; each
-- is written out explicitly below so policies are auditable in the dashboard.

-- service_departments
drop policy if exists departments_public_read on public.service_departments;
create policy departments_public_read on public.service_departments
  for select to anon, authenticated using (status = 'published');
drop policy if exists departments_admin_all on public.service_departments;
create policy departments_admin_all on public.service_departments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- services
drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services
  for select to anon, authenticated using (status = 'published');
drop policy if exists services_admin_all on public.services;
create policy services_admin_all on public.services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- portfolio_categories
drop policy if exists portfolio_categories_public_read on public.portfolio_categories;
create policy portfolio_categories_public_read on public.portfolio_categories
  for select to anon, authenticated using (is_active);
drop policy if exists portfolio_categories_admin_all on public.portfolio_categories;
create policy portfolio_categories_admin_all on public.portfolio_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- media_assets: unpublished media is never anon-visible (drafts are private).
drop policy if exists media_public_read on public.media_assets;
create policy media_public_read on public.media_assets
  for select to anon, authenticated using (status = 'published' and bucket = 'media-public');
drop policy if exists media_admin_all on public.media_assets;
create policy media_admin_all on public.media_assets
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- projects
drop policy if exists projects_public_read on public.projects;
create policy projects_public_read on public.projects
  for select to anon, authenticated using (status = 'published');
drop policy if exists projects_admin_all on public.projects;
create policy projects_admin_all on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- project_media: visible only through a published project.
drop policy if exists project_media_public_read on public.project_media;
create policy project_media_public_read on public.project_media
  for select to anon, authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and p.status = 'published')
  );
drop policy if exists project_media_admin_all on public.project_media;
create policy project_media_admin_all on public.project_media
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- gallery_categories
drop policy if exists gallery_categories_public_read on public.gallery_categories;
create policy gallery_categories_public_read on public.gallery_categories
  for select to anon, authenticated using (is_active);
drop policy if exists gallery_categories_admin_all on public.gallery_categories;
create policy gallery_categories_admin_all on public.gallery_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- gallery_items
drop policy if exists gallery_items_public_read on public.gallery_items;
create policy gallery_items_public_read on public.gallery_items
  for select to anon, authenticated using (status = 'published');
drop policy if exists gallery_items_admin_all on public.gallery_items;
create policy gallery_items_admin_all on public.gallery_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- inquiries: anonymous INSERT only (new + consented). No anon SELECT ever.
drop policy if exists inquiries_anon_insert on public.inquiries;
create policy inquiries_anon_insert on public.inquiries
  for insert to anon with check (status = 'new' and consent = true);
drop policy if exists inquiries_admin_all on public.inquiries;
create policy inquiries_admin_all on public.inquiries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- blog_categories
drop policy if exists blog_categories_public_read on public.blog_categories;
create policy blog_categories_public_read on public.blog_categories
  for select to anon, authenticated using (is_active);
drop policy if exists blog_categories_admin_all on public.blog_categories;
create policy blog_categories_admin_all on public.blog_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- blog_posts
drop policy if exists blog_posts_public_read on public.blog_posts;
create policy blog_posts_public_read on public.blog_posts
  for select to anon, authenticated using (status = 'published');
drop policy if exists blog_posts_admin_all on public.blog_posts;
create policy blog_posts_admin_all on public.blog_posts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- faqs
drop policy if exists faqs_public_read on public.faqs;
create policy faqs_public_read on public.faqs
  for select to anon, authenticated using (is_active);
drop policy if exists faqs_admin_all on public.faqs;
create policy faqs_admin_all on public.faqs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- team_members
drop policy if exists team_public_read on public.team_members;
create policy team_public_read on public.team_members
  for select to anon, authenticated using (status = 'published');
drop policy if exists team_admin_all on public.team_members;
create policy team_admin_all on public.team_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- industries
drop policy if exists industries_public_read on public.industries;
create policy industries_public_read on public.industries
  for select to anon, authenticated using (is_active);
drop policy if exists industries_admin_all on public.industries;
create policy industries_admin_all on public.industries
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- process_steps
drop policy if exists process_public_read on public.process_steps;
create policy process_public_read on public.process_steps
  for select to anon, authenticated using (is_active);
drop policy if exists process_admin_all on public.process_steps;
create policy process_admin_all on public.process_steps
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- site_settings: single public config row.
drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists settings_admin_all on public.site_settings;
create policy settings_admin_all on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- activity_logs: admins insert + read; immutable (no update/delete policies).
drop policy if exists activity_admin_insert on public.activity_logs;
create policy activity_admin_insert on public.activity_logs
  for insert to authenticated with check (public.is_admin());
drop policy if exists activity_admin_select on public.activity_logs;
create policy activity_admin_select on public.activity_logs
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage buckets + policies
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media-private', 'media-private', false, 52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']),
  ('media-public', 'media-public', true, 52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;

-- media-public: anyone may read published files (public bucket); writes admin-only.
drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'media-public');
drop policy if exists media_public_admin_write on storage.objects;
create policy media_public_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'media-public' and public.is_admin())
  with check (bucket_id = 'media-public' and public.is_admin());

-- media-private: administrators only, every operation (uploads, TUS, moves).
drop policy if exists media_private_admin_all on storage.objects;
create policy media_private_admin_all on storage.objects
  for all to authenticated
  using (bucket_id = 'media-private' and public.is_admin())
  with check (bucket_id = 'media-private' and public.is_admin());
