-- Managed By Luna — Phase 4 executable hardening verification (pgTAP).
--
-- Covers migration 0006:
-- * Telegram update lifecycle: atomic claim, lease blocks concurrent
--   processing, failure recording + reclaim/retry, completion is terminal,
--   expired-lease reclaim (crashed worker), attempt exhaustion.
-- * Global AI budget: atomic daily cap across all channels.
-- * Browser roles (anon/authenticated) cannot execute the new RPCs.
--
-- Run after `supabase db reset` with:
--   supabase test db supabase/tests
-- (requires 000-setup-tests-hooks.sql helpers; runs in one transaction.)

begin;

select plan(30);

-- Fixtures -------------------------------------------------------------------
select tests.create_supabase_user('luna_member4', 'luna-member4@test.local');

-- Telegram lifecycle (as table/function owner) --------------------------------
-- 1. First delivery claims the update.
select is(public.claim_telegram_update(900000101), 'claimed', 'first claim succeeds');
-- 2. A concurrent duplicate is blocked by the active lease.
select is(public.claim_telegram_update(900000101), 'in_progress', 'lease blocks concurrent claim');
-- 3. Recording a failure succeeds and releases the lease.
select is(public.fail_telegram_update(900000101, 'db_transient'), true, 'fail records transition');
-- 4. The failure reason is stored for recovery/audit.
select is(
  (select last_error from public.telegram_processed_updates where update_id = 900000101),
  'db_transient', 'failure reason recorded'
);
-- 5. A failed update can be reclaimed for retry (not permanently consumed).
select is(public.claim_telegram_update(900000101), 'claimed', 'reclaim after failure');
-- 6. Reclaim increments the attempt counter.
select is(
  (select attempts from public.telegram_processed_updates where update_id = 900000101),
  2, 'attempts incremented on reclaim'
);
-- 7. Completion succeeds from processing.
select is(public.complete_telegram_update(900000101), true, 'complete transitions to completed');
-- 8. Completed updates are terminal (never reprocessed).
select is(public.claim_telegram_update(900000101), 'completed', 'completed is terminal');

-- Expired-lease reclaim + exhaustion -----------------------------------------
-- 9. Fresh update claims normally.
select is(public.claim_telegram_update(900000102), 'claimed', 'second update claims');
-- Simulate a crashed worker: lease already expired.
update public.telegram_processed_updates
   set lease_expires_at = now() - interval '1 minute'
 where update_id = 900000102;
-- 10. Expired lease is reclaimable.
select is(public.claim_telegram_update(900000102), 'claimed', 'expired lease reclaimed');
-- Drive attempts to the maximum (5) with explicit fail/reclaim cycles.
-- 11. Fail attempt 2.
select is(public.fail_telegram_update(900000102, 'boom'), true, 'fail attempt 2 recorded');
-- 12. Reclaim attempt 3.
select is(public.claim_telegram_update(900000102), 'claimed', 'reclaim attempt 3');
-- 13. Fail attempt 3.
select is(public.fail_telegram_update(900000102, 'boom'), true, 'fail attempt 3 recorded');
-- 14. Reclaim attempt 4.
select is(public.claim_telegram_update(900000102), 'claimed', 'reclaim attempt 4');
-- 15. Fail attempt 4.
select is(public.fail_telegram_update(900000102, 'boom'), true, 'fail attempt 4 recorded');
-- 16. Reclaim attempt 5 (the maximum).
select is(public.claim_telegram_update(900000102), 'claimed', 'reclaim attempt 5 (max)');
-- 17. Fail attempt 5.
select is(public.fail_telegram_update(900000102, 'boom'), true, 'fail attempt 5 recorded');
-- 18. Further claims are exhausted (no infinite poison loop).
select is(public.claim_telegram_update(900000102), 'exhausted', 'exhausted after max attempts');
-- 19. The exhausted row remains in the terminal failed state.
select is(
  (select status from public.telegram_processed_updates where update_id = 900000102),
  'failed', 'exhausted row remains failed'
);
-- 20. Null update id is rejected loudly.
select throws_ok(
  $$select public.claim_telegram_update(null)$$, 'P0001', null,
  'null update_id rejected'
);

-- Global AI budget -------------------------------------------------------------
-- 21-23. First three consumptions within a cap of 3 succeed.
select is(public.consume_ai_global_budget(3), true, 'global budget allows 1st');
select is(public.consume_ai_global_budget(3), true, 'global budget allows 2nd');
select is(public.consume_ai_global_budget(3), true, 'global budget allows 3rd');
-- 24. The fourth exceeds the daily cap.
select is(public.consume_ai_global_budget(3), false, 'global budget blocks over-cap request');
-- 25. The rejected request did not increment the counter.
select is(
  (select request_count from public.ai_global_usage_daily
    where day = (now() at time zone 'utc')::date),
  3, 'over-cap request not counted'
);

-- Legacy-shape rows (pre-lifecycle inserts) default to completed --------------
-- 26. An insert carrying only update_id lands as completed (old semantics).
insert into public.telegram_processed_updates (update_id) values (900000103);
select is(
  (select status from public.telegram_processed_updates where update_id = 900000103),
  'completed', 'legacy insert defaults to completed'
);

-- Anonymous role ---------------------------------------------------------------
select tests.clear_authentication();

-- 27. Anon cannot claim Telegram updates.
select throws_ok(
  $$select public.claim_telegram_update(900000201)$$, '42501', null,
  'anon cannot execute claim_telegram_update'
);
-- 28. Anon cannot complete Telegram updates.
select throws_ok(
  $$select public.complete_telegram_update(900000101)$$, '42501', null,
  'anon cannot execute complete_telegram_update'
);
-- 29. Anon cannot consume the global AI budget.
select throws_ok(
  $$select public.consume_ai_global_budget(1000)$$, '42501', null,
  'anon cannot execute consume_ai_global_budget'
);

-- Authenticated non-admin ------------------------------------------------------
select tests.authenticate_as('luna_member4');

-- 30. Non-admin authenticated users cannot fail (forge) Telegram updates.
select throws_ok(
  $$select public.fail_telegram_update(900000101, 'x')$$, '42501', null,
  'authenticated non-admin cannot execute fail_telegram_update'
);

select * from finish();
rollback;
