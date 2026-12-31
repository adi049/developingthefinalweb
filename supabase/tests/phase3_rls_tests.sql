-- Managed By Luna — Phase 3 executable RLS verification (pgTAP).
--
-- Covers chat/AI/Telegram tables from migration 20260101000004:
-- public + non-admin roles have no access; admins read/manage settings and
-- handoffs through RLS; Telegram security tables are service-role only;
-- the AI rate limiter works and is not executable by browser roles.
--
-- Run after `supabase db reset` with:
--   supabase test db supabase/tests
-- (requires 000-setup-tests-hooks.sql helpers; runs in one transaction.)

begin;

select plan(19);

-- Fixtures -------------------------------------------------------------------
select tests.create_supabase_user('luna_admin3', 'luna-admin3@test.local');
select tests.create_supabase_user('luna_member3', 'luna-member3@test.local');

insert into public.admin_profiles (user_id, role, display_name)
values (tests.get_supabase_uid('luna_admin3'), 'admin', 'Phase 3 Test Admin');

insert into public.chat_sessions (id, channel, visitor_id, status)
values ('30000000-0000-4000-8000-000000000001', 'web', 'visitor-1', 'active');

insert into public.chat_messages (id, session_id, role, content)
values ('30000000-0000-4000-8000-000000000002',
        '30000000-0000-4000-8000-000000000001', 'user', 'Hello Luna');

insert into public.human_handoff_requests (id, name, contact, message)
values ('30000000-0000-4000-8000-000000000003', 'Test Visitor', 'visitor@example.com', 'Please call me');

insert into public.telegram_processed_updates (update_id)
values (900000001);

insert into public.ai_rate_attempts (visitor_hash, created_at)
values (repeat('e', 64), now() - interval '2 hours');

-- Schema invariants ----------------------------------------------------------
-- 1. Singleton ai_settings row seeded.
select is(
  (select count(*)::integer from public.ai_settings where id = 1),
  1,
  'ai_settings singleton row exists'
);
-- 2. RLS enabled on every public table (Phase 3 tables included).
select is(
  (select count(*)::integer
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0,
  'RLS enabled on all public tables (incl. Phase 3)'
);
-- 3. No policies at all on Telegram security tables for browser roles.
select is(
  (select count(*)::integer
     from pg_policies
    where schemaname = 'public'
      and tablename in ('telegram_processed_updates', 'telegram_action_confirmations',
                        'telegram_media_uploads', 'telegram_notification_logs',
                        'ai_rate_attempts')),
  0,
  'no browser-role policies on Telegram/rate tables'
);

-- Anonymous role -------------------------------------------------------------
select tests.clear_authentication();

-- 4. Anon cannot read chat sessions (privileges revoked).
select throws_ok(
  $$select id from public.chat_sessions where id = '30000000-0000-4000-8000-000000000001'$$,
  '42501', null,
  'anon cannot read chat_sessions'
);
-- 5. Anon cannot read chat messages.
select throws_ok(
  $$select id from public.chat_messages where session_id = '30000000-0000-4000-8000-000000000001'$$,
  '42501', null,
  'anon cannot read chat_messages'
);
-- 6. Anon cannot read ai_settings.
select throws_ok(
  $$select id from public.ai_settings where id = 1$$,
  '42501', null,
  'anon cannot read ai_settings'
);
-- 7. Anon cannot read Telegram processed updates.
select throws_ok(
  $$select update_id from public.telegram_processed_updates$$,
  '42501', null,
  'anon cannot read telegram_processed_updates'
);
-- 8. Anon cannot insert into Telegram processed updates.
select throws_ok(
  $$insert into public.telegram_processed_updates (update_id) values (900000002)$$,
  '42501', null,
  'anon cannot write telegram_processed_updates'
);
-- 9. Anon cannot execute the AI rate limiter.
select throws_ok(
  $$select public.consume_ai_rate_limit(repeat('f', 64), 10, 120)$$,
  '42501', null,
  'anon cannot execute consume_ai_rate_limit'
);

-- Authenticated non-admin -----------------------------------------------------
select tests.authenticate_as('luna_member3');

-- 10. Non-admin sees no chat sessions.
select is(
  (select count(*) from public.chat_sessions),
  0::bigint,
  'non-admin sees no chat_sessions rows'
);
-- 11. Non-admin cannot update ai_settings.
select is_empty(
  $$update public.ai_settings set enabled = false where id = 1 returning id$$,
  'non-admin cannot update ai_settings'
);
-- 12. Non-admin cannot read handoff requests.
select is(
  (select count(*) from public.human_handoff_requests),
  0::bigint,
  'non-admin sees no handoff requests'
);
-- 13. Non-admin cannot read Telegram media uploads (privileges revoked).
select throws_ok(
  $$select id from public.telegram_media_uploads$$,
  '42501', null,
  'non-admin cannot read telegram_media_uploads'
);

-- Authenticated admin ---------------------------------------------------------
select tests.authenticate_as('luna_admin3');

-- 14. Admin can read ai_settings.
select ok(
  exists (select 1 from public.ai_settings where id = 1),
  'admin can read ai_settings'
);
-- 15. Admin can update ai_settings (AI Manager).
select lives_ok(
  $$update public.ai_settings set welcome_message = 'Welcome (test)' where id = 1$$,
  'admin can update ai_settings'
);
-- 16. Admin can read chat transcripts.
select ok(
  exists (select 1 from public.chat_messages where content = 'Hello Luna'),
  'admin can read chat_messages'
);
-- 17. Admin cannot write Telegram processed updates (service-role only).
select throws_ok(
  $$insert into public.telegram_processed_updates (update_id) values (900000003)$$,
  '42501', null,
  'admin cannot write telegram_processed_updates'
);

-- Service role: rate limiter --------------------------------------------------
select tests.authenticate_as_service_role();

-- 18. Service role consumes the AI rate limiter and cleans expired attempts.
select is(
  public.consume_ai_rate_limit(repeat('a', 64), 10, 120),
  true,
  'service_role consume_ai_rate_limit allows first attempt'
);
select is(
  (select count(*) from public.ai_rate_attempts where visitor_hash = repeat('e', 64)),
  0::bigint,
  'consume_ai_rate_limit cleans expired attempts'
);

reset role;
select * from finish();

rollback;
