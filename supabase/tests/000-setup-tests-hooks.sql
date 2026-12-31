-- Managed By Luna — test harness helpers for `supabase test db` (pgTAP).
--
-- This file runs FIRST (alphabetical order) and is intentionally not wrapped
-- in a transaction: the helper functions must persist for the test files
-- that follow. It provides the small subset of Supabase test-helper
-- behaviour this suite needs: create throwaway auth users and switch the
-- current role/JWT claims between anon / authenticated / service_role.
--
-- Pattern follows the Supabase docs for pgTAP RLS testing: policies see the
-- same `auth.uid()` they would see from a real request because the `sub`
-- claim is placed in `request.jwt.claims` and the Postgres role is switched
-- locally inside the test transaction.

create schema if not exists tests;

create or replace function tests.create_supabase_user(identifier text, email text default null)
returns uuid
language plpgsql
security definer
set search_path = auth, pg_temp
as $$
declare
  v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, email, phone, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
  values (
    v_id,
    coalesce(email, identifier || '@test.local'),
    null,
    jsonb_build_object('test_identifier', identifier),
    '{}'::jsonb,
    now(),
    now()
  );
  return v_id;
end;
$$;

create or replace function tests.get_supabase_user(identifier text)
returns json
language plpgsql
security definer
set search_path = auth, pg_temp
as $$
declare
  v_user json;
begin
  select json_build_object(
           'id', id,
           'email', email,
           'phone', phone,
           'raw_user_meta_data', raw_user_meta_data,
           'raw_app_meta_data', raw_app_meta_data
         )
    into v_user
  from auth.users
  where raw_user_meta_data ->> 'test_identifier' = identifier
  limit 1;

  if v_user is null then
    raise exception 'test user % not found', identifier;
  end if;
  return v_user;
end;
$$;

create or replace function tests.get_supabase_uid(identifier text)
returns uuid
language plpgsql
security definer
set search_path = auth, pg_temp
as $$
declare
  v_id uuid;
begin
  select id into v_id
  from auth.users
  where raw_user_meta_data ->> 'test_identifier' = identifier
  limit 1;

  if v_id is null then
    raise exception 'test user % not found', identifier;
  end if;
  return v_id;
end;
$$;

-- NOTE: intentionally NOT security definer — Postgres forbids SET ROLE
-- inside a security-definer function. It only reads the test user and
-- switches the caller's role + JWT claims for the rest of the transaction.
create or replace function tests.authenticate_as(identifier text)
returns void
language plpgsql
set search_path = auth, public, pg_temp
as $$
declare
  v_user json := tests.get_supabase_user(identifier);
begin
  perform set_config('role', 'authenticated', true);
  perform set_config(
    'request.jwt.claims',
    json_build_object(
      'sub', v_user ->> 'id',
      'email', v_user ->> 'email',
      'role', 'authenticated',
      'user_metadata', v_user -> 'raw_user_meta_data',
      'app_metadata', v_user -> 'raw_app_meta_data'
    )::text,
    true
  );
end;
$$;

create or replace function tests.authenticate_as_service_role()
returns void
language plpgsql
as $$
begin
  perform set_config('role', 'service_role', true);
  perform set_config('request.jwt.claims', '{"role":"service_role"}', true);
end;
$$;

create or replace function tests.clear_authentication()
returns void
language plpgsql
as $$
begin
  perform set_config('role', 'anon', true);
  perform set_config('request.jwt.claims', '{}', true);
end;
$$;

grant usage on schema tests to anon, authenticated, service_role;
grant execute on all functions in schema tests to anon, authenticated, service_role;
