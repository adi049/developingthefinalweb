-- Managed By Luna — executable RLS verification suite (pgTAP).
--
-- Run with the Supabase local stack:
--   supabase start
--   supabase db reset
--   supabase test db supabase/tests
--
-- `000-setup-tests-hooks.sql` must run first (alphabetical): it creates the
-- tests.* helpers used below to create throwaway auth users and to switch
-- role + JWT claims exactly the way a real request would.
--
-- Every assertion below is a real pgTAP check against the live policies.
-- There are no placeholder or skipped checks. The whole file runs in one
-- transaction and rolls back, so fixtures never persist.

begin;

select plan(49);

-- ---------------------------------------------------------------------------
-- Fixtures (as the table owner, before any role switching)
-- ---------------------------------------------------------------------------
select tests.create_supabase_user('luna_admin', 'luna-admin@test.local');
select tests.create_supabase_user('luna_member', 'luna-member@test.local');

insert into public.admin_profiles (user_id, role, display_name)
values (tests.get_supabase_uid('luna_admin'), 'admin', 'RLS Test Admin');

insert into public.portfolio_categories (id, name, slug, sort_order, is_active)
values ('10000000-0000-4000-8000-000000000001', 'RLS Portfolio', 'rls-portfolio', 0, true);

insert into public.media_assets (id, title, bucket, storage_path, public_url, kind, mime_type, file_size, status)
values
  ('10000000-0000-4000-8000-000000000002', 'RLS Public Media', 'media-public', 'rls-public.jpg',
   'https://example.supabase.co/storage/v1/object/public/media-public/rls-public.jpg', 'image', 'image/jpeg', 1, 'published'),
  ('10000000-0000-4000-8000-000000000003', 'RLS Draft Media', 'media-private', 'rls-private.jpg',
   null, 'image', 'image/jpeg', 1, 'draft');

insert into public.projects (id, title, slug, category_id, description, industry, project_url, cover_media_id, status)
values
  ('10000000-0000-4000-8000-000000000004', 'RLS Published Project', 'rls-published-project',
   '10000000-0000-4000-8000-000000000001', 'Published fixture', 'Testing', 'https://example.com/rls-published',
   '10000000-0000-4000-8000-000000000002', 'published'),
  ('10000000-0000-4000-8000-000000000005', 'RLS Draft Project', 'rls-draft-project',
   '10000000-0000-4000-8000-000000000001', 'Draft fixture', 'Testing', 'https://example.com/rls-draft',
   '10000000-0000-4000-8000-000000000003', 'draft');

insert into public.gallery_categories (id, name, slug, sort_order, is_active)
values ('10000000-0000-4000-8000-000000000006', 'RLS Gallery', 'rls-gallery', 0, true);

insert into public.gallery_items (id, slug, title, category_id, source_type, kind, media_id, status)
values
  ('10000000-0000-4000-8000-000000000007', 'rls-published-gallery', 'RLS Published Gallery',
   '10000000-0000-4000-8000-000000000006', 'upload', 'image',
   '10000000-0000-4000-8000-000000000002', 'published'),
  ('10000000-0000-4000-8000-000000000008', 'rls-draft-gallery', 'RLS Draft Gallery',
   '10000000-0000-4000-8000-000000000006', 'upload', 'image',
   '10000000-0000-4000-8000-000000000003', 'draft');

insert into public.blog_categories (id, name, slug, sort_order, is_active)
values ('10000000-0000-4000-8000-000000000009', 'RLS Blog', 'rls-blog', 0, true);

insert into public.blog_posts (id, title, slug, excerpt, body, category_id, author, cover_media_id, status, published_at)
values
  ('10000000-0000-4000-8000-000000000010', 'RLS Published Post', 'rls-published-post', 'Published fixture excerpt',
   '[]'::jsonb, '10000000-0000-4000-8000-000000000009', 'RLS Test',
   '10000000-0000-4000-8000-000000000002', 'published', now()),
  ('10000000-0000-4000-8000-000000000011', 'RLS Draft Post', 'rls-draft-post', 'Draft fixture excerpt',
   '[]'::jsonb, '10000000-0000-4000-8000-000000000009', 'RLS Test',
   '10000000-0000-4000-8000-000000000003', 'draft', null);

insert into public.inquiries (id, full_name, email, phone, service, budget_range, description, preferred_contact, consent, status)
values ('10000000-0000-4000-8000-000000000012', 'RLS Fixture Person', 'fixture@example.com', '+919999999999',
        'Website', 'Test', 'Fixture inquiry for RLS verification.', 'email', true, 'new');

insert into public.activity_logs (id, admin_user_id, admin_email, action, entity_type, entity_id)
values ('10000000-0000-4000-8000-000000000013', tests.get_supabase_uid('luna_admin'),
        'luna-admin@test.local', 'test_fixture', 'test', 'seed');

insert into storage.objects (bucket_id, name, owner)
values
  ('media-public', 'rls-public.jpg', tests.get_supabase_uid('luna_admin')),
  ('media-private', 'rls-private.jpg', tests.get_supabase_uid('luna_admin'));

-- Expired rate-limit attempt that the consume RPC must clean up.
insert into public.enquiry_attempts (ip_hash, created_at)
values (repeat('a', 64), now() - interval '2 hours');

-- ---------------------------------------------------------------------------
-- Schema invariants (owner context)
-- ---------------------------------------------------------------------------
-- 1. RLS is enabled on every public table.
select is(
  (select count(*)::integer
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0,
  'RLS enabled on all public tables'
);
-- 2. No anonymous INSERT policy remains on inquiries (server-only writes).
select is(
  (select count(*)::integer
     from pg_policies
    where schemaname = 'public' and tablename = 'inquiries' and cmd = 'INSERT'
      and 'anon' = any (roles)),
  0,
  'no anon INSERT policy on inquiries'
);
-- 3/4. Rate-limit functions exist.
select ok(
  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname = 'consume_enquiry_rate_limit'),
  'consume_enquiry_rate_limit exists'
);
select ok(
  exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname = 'cleanup_enquiry_attempts'),
  'cleanup_enquiry_attempts exists'
);

-- ---------------------------------------------------------------------------
-- Anonymous role
-- ---------------------------------------------------------------------------
select tests.clear_authentication();

-- 5. Anon cannot read inquiries (no table privileges at all after migration 0003).
select throws_ok(
  $$select id from public.inquiries where id = '10000000-0000-4000-8000-000000000012'$$,
  '42501', null,
  'anon cannot read inquiries'
);
-- 6. Anon cannot directly insert inquiries (writes are server-only now).
select throws_ok(
  $$insert into public.inquiries (full_name, email, phone, service, budget_range, description, preferred_contact, consent, status)
    values ('Anon Attacker', 'anon@example.com', '+919999999999', 'Website', 'Test', 'Direct insert attempt that must be rejected.', 'email', true, 'new')$$,
  '42501', null,
  'anon cannot directly insert inquiries'
);
-- 7/8. Anon sees published projects only.
select ok(
  exists (select 1 from public.projects where slug = 'rls-published-project'),
  'anon sees published project'
);
select is_empty(
  $$select id from public.projects where slug = 'rls-draft-project'$$,
  'anon does not see draft project'
);
-- 9/10. Anon sees published blog posts only.
select ok(
  exists (select 1 from public.blog_posts where slug = 'rls-published-post'),
  'anon sees published blog post'
);
select is_empty(
  $$select id from public.blog_posts where slug = 'rls-draft-post'$$,
  'anon does not see draft blog post'
);
-- 11/12. Anon sees published gallery items only.
select ok(
  exists (select 1 from public.gallery_items where slug = 'rls-published-gallery'),
  'anon sees published gallery item'
);
select is_empty(
  $$select id from public.gallery_items where slug = 'rls-draft-gallery'$$,
  'anon does not see draft gallery item'
);
-- 13. Anon cannot update content.
select is_empty(
  $$update public.projects set title = 'Hacked' where slug = 'rls-published-project' returning id$$,
  'anon cannot update projects'
);
-- 14. Anon cannot delete content.
select is_empty(
  $$delete from public.projects where slug = 'rls-published-project' returning id$$,
  'anon cannot delete projects'
);
-- 15. Anon cannot insert content.
select throws_ok(
  $$insert into public.projects (title, slug, description, project_url, status)
    values ('Anon Insert', 'anon-inserted-project', 'Must be rejected', 'https://example.com/anon', 'published')$$,
  '42501', null,
  'anon cannot insert projects'
);
-- 16. Anon cannot read admin profiles.
select is_empty(
  $$select user_id from public.admin_profiles where user_id = tests.get_supabase_uid('luna_admin')$$,
  'anon cannot read admin_profiles'
);
-- 17. Anon cannot read activity logs.
select is_empty(
  $$select id from public.activity_logs where id = '10000000-0000-4000-8000-000000000013'$$,
  'anon cannot read activity_logs'
);
-- 18. Anon cannot update site settings.
select is_empty(
  $$update public.site_settings set email = 'hacked@example.com' where id = 1 returning id$$,
  'anon cannot update site_settings'
);
-- 19/20. Media rows: published/public visible, draft/private hidden.
select ok(
  exists (select 1 from public.media_assets where id = '10000000-0000-4000-8000-000000000002'),
  'anon sees published media row'
);
select is_empty(
  $$select id from public.media_assets where id = '10000000-0000-4000-8000-000000000003'$$,
  'anon does not see draft media row'
);
-- 21/22. Storage objects: public readable, private hidden.
select ok(
  exists (select 1 from storage.objects where bucket_id = 'media-public' and name = 'rls-public.jpg'),
  'anon can read public storage object'
);
select is_empty(
  $$select id from storage.objects where bucket_id = 'media-private' and name = 'rls-private.jpg'$$,
  'anon cannot see private storage object'
);
-- 23. Anon cannot upload to the public bucket.
select throws_ok(
  $$insert into storage.objects (bucket_id, name, owner)
    values ('media-public', 'anon-upload.jpg', tests.get_supabase_uid('luna_member'))$$,
  '42501', null,
  'anon cannot upload to public bucket'
);
-- 24. Anon cannot delete from the public bucket.
select is_empty(
  $$delete from storage.objects where bucket_id = 'media-public' and name = 'rls-public.jpg' returning id$$,
  'anon cannot delete public storage object'
);
-- 25. Anon cannot execute the server-only rate limiter.
select throws_ok(
  $$select public.consume_enquiry_rate_limit(repeat('c', 64), 5, 30)$$,
  '42501', null,
  'anon cannot execute consume_enquiry_rate_limit'
);

-- ---------------------------------------------------------------------------
-- Authenticated non-admin role
-- ---------------------------------------------------------------------------
select tests.authenticate_as('luna_member');

-- 26. Non-admin cannot read inquiries.
select is_empty(
  $$select id from public.inquiries where id = '10000000-0000-4000-8000-000000000012'$$,
  'non-admin cannot read inquiries'
);
-- 27. Non-admin cannot read activity logs.
select is_empty(
  $$select id from public.activity_logs where id = '10000000-0000-4000-8000-000000000013'$$,
  'non-admin cannot read activity_logs'
);
-- 28. Non-admin sees no admin_profiles rows (owns none).
select is(
  (select count(*) from public.admin_profiles),
  0::bigint,
  'non-admin sees no admin_profiles rows'
);
-- 29. Non-admin cannot insert content.
select throws_ok(
  $$insert into public.projects (title, slug, description, project_url, status)
    values ('Member Insert', 'member-inserted-project', 'Must be rejected', 'https://example.com/member', 'published')$$,
  '42501', null,
  'non-admin cannot insert projects'
);
-- 30. Non-admin cannot update content.
select is_empty(
  $$update public.projects set title = 'Hacked' where slug = 'rls-published-project' returning id$$,
  'non-admin cannot update projects'
);
-- 31. Non-admin cannot delete content.
select is_empty(
  $$delete from public.projects where slug = 'rls-published-project' returning id$$,
  'non-admin cannot delete projects'
);
-- 32. Non-admin does not see draft media.
select is_empty(
  $$select id from public.media_assets where id = '10000000-0000-4000-8000-000000000003'$$,
  'non-admin does not see draft media row'
);
-- 33. Non-admin cannot execute the server-only rate limiter.
select throws_ok(
  $$select public.consume_enquiry_rate_limit(repeat('c', 64), 5, 30)$$,
  '42501', null,
  'non-admin cannot execute consume_enquiry_rate_limit'
);
-- 34. Non-admin cannot insert themselves an admin profile.
select throws_ok(
  $$insert into public.admin_profiles (user_id, role, display_name)
    values (tests.get_supabase_uid('luna_member'), 'admin', 'Self Promoted')$$,
  '42501', null,
  'non-admin cannot insert an admin_profiles row'
);
-- 35. Non-admin cannot update an admin profile.
select is_empty(
  $$update public.admin_profiles set display_name = 'Hacked'
    where user_id = tests.get_supabase_uid('luna_admin') returning user_id$$,
  'non-admin cannot update admin_profiles'
);
-- 36. Non-admin cannot delete an admin profile.
select is_empty(
  $$delete from public.admin_profiles
    where user_id = tests.get_supabase_uid('luna_admin') returning user_id$$,
  'non-admin cannot delete admin_profiles'
);

-- ---------------------------------------------------------------------------
-- Authenticated admin role
-- ---------------------------------------------------------------------------
select tests.authenticate_as('luna_admin');

-- 37. Admin can read inquiries.
select ok(
  exists (select 1 from public.inquiries where id = '10000000-0000-4000-8000-000000000012'),
  'admin can read inquiries'
);
-- 38. Admin can update inquiry status.
select lives_ok(
  $$update public.inquiries set status = 'contacted' where id = '10000000-0000-4000-8000-000000000012'$$,
  'admin can update inquiry status'
);
-- 39. Admin can create content.
select lives_ok(
  $$insert into public.portfolio_categories (name, slug, sort_order, is_active)
    values ('RLS Admin Created', 'rls-admin-created', 99, true)$$,
  'admin can insert content'
);
-- 40. Admin can see draft projects.
select ok(
  exists (select 1 from public.projects where slug = 'rls-draft-project'),
  'admin can see draft project'
);
-- 41. Admin can see draft media.
select ok(
  exists (select 1 from public.media_assets where id = '10000000-0000-4000-8000-000000000003'),
  'admin can see draft media row'
);
-- 42. Admin can append activity logs.
select lives_ok(
  $$insert into public.activity_logs (admin_user_id, admin_email, action, entity_type)
    values (tests.get_supabase_uid('luna_admin'), 'luna-admin@test.local', 'rls_test_insert', 'test')$$,
  'admin can insert activity_logs'
);
-- 43. Activity logs are immutable: no updates even for admins.
select is_empty(
  $$update public.activity_logs set action = 'tampered'
    where id = '10000000-0000-4000-8000-000000000013' returning id$$,
  'admin cannot update activity_logs'
);
-- 44. Activity logs are immutable: no deletes even for admins.
select is_empty(
  $$delete from public.activity_logs
    where id = '10000000-0000-4000-8000-000000000013' returning id$$,
  'admin cannot delete activity_logs'
);

-- ---------------------------------------------------------------------------
-- Service role: rate limiter + cleanup (server-only surface)
-- ---------------------------------------------------------------------------
select tests.authenticate_as_service_role();

-- 45. Service role can consume the rate limiter (first attempt allowed).
select is(
  public.consume_enquiry_rate_limit(repeat('b', 64), 5, 30),
  true,
  'service_role consume_enquiry_rate_limit allows first attempt'
);
-- 46. Consuming cleaned up the expired attempt inserted during setup.
select is(
  (select count(*) from public.enquiry_attempts where ip_hash = repeat('a', 64)),
  0::bigint,
  'consume_enquiry_rate_limit cleans expired attempts'
);

insert into public.enquiry_attempts (ip_hash, created_at)
values (repeat('d', 64), now() - interval '2 hours');

-- 47. Cleanup function removes expired attempts and reports the count.
select ok(
  public.cleanup_enquiry_attempts(interval '1 hour') >= 1,
  'cleanup_enquiry_attempts removes expired attempts'
);
-- 48. Service role bypasses RLS for server-side reads (enquiry route path).
select ok(
  exists (select 1 from public.inquiries where id = '10000000-0000-4000-8000-000000000012'),
  'service_role can read inquiries server-side'
);

select tests.clear_authentication();

-- 49. Anon cannot execute the cleanup function either.
select throws_ok(
  $$select public.cleanup_enquiry_attempts(interval '1 hour')$$,
  '42501', null,
  'anon cannot execute cleanup_enquiry_attempts'
);

reset role;
select * from finish();

rollback;
