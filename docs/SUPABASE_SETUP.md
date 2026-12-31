# Supabase Setup — Managed By Luna (Phase 2)

Complete guide to connecting the Supabase backend: database, Auth, Storage,
the hidden admin control centre, and verification. **No credentials exist in
this repository** — everything below is performed by the studio owner in the
Supabase dashboard / CLI. Never commit `.env.local` or any key.

> Status honesty: as of the Phase 2 handoff, the migrations in
> `supabase/migrations/` have **not been applied to a live project** and the
> RLS test file has **not been executed**, because no Supabase project or
> credentials were available in the build environment. The application code
> is complete and builds cleanly unconfigured (public pages then render empty
> in production with a loud server log — never silent stale seed data).

## 1. Create the project

1. Sign in at [supabase.com](https://supabase.com) and create a new project
   (Free plan is sufficient: 500 MB database, 1 GB storage — respect the
   upload limits in §7).
2. Note the project region; keep the database password somewhere safe
   (password manager) — it is **not** used by the app at runtime.

## 2. Environment variables

Project Settings → API gives you:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Publishable key (anon)** → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  (the app also accepts the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` name)

Locally: `cp .env.example .env.local` and fill the values.
In production (Vercel/your host): set the same three variables
(`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) in the deployment dashboard, then
redeploy. `NEXT_PUBLIC_*` values are baked in at build time.

There is intentionally **no service-role key** anywhere: the anon/publishable
key is safe in browsers only because RLS (migration 0001) restricts every
table. Do not add one.

## 3. Apply migrations

Option A — Supabase CLI (recommended):

```bash
npx supabase link --project-ref YOUR_REF
npx supabase db push        # applies 0001 (schema+RLS+buckets) then 0002 (seed)
```

Option B — SQL editor: paste `supabase/migrations/20260101000001_phase2_schema.sql`,
run it, then run `20260101000002_phase2_seed.sql`. Both files are written to
be re-runnable (idempotent seed via `ON CONFLICT DO NOTHING`).

The seed loads verified Phase 1 content only: 4 departments, 40 services,
6 portfolio categories, 8 published projects, 4 blog categories, 6 posts,
10 FAQs, 3 team members, 6 industries, 6 process steps, and the single
`site_settings` row (verified phone/WhatsApp/email; socials NULL).

## 4. Storage buckets (created by migration 0001)

- `media-private` (private) — ALL uploads land here as drafts. Admin-only.
- `media-public` (public) — files move here **only** when an admin publishes
  them in the Media Library; unpublishing moves them back to private.

Both allow JPEG/PNG/WebP/AVIF and MP4/WebM, max 50 MB per object (Free-plan
limit). The app enforces 6 MB for images and 50 MB for videos (TUS resumable
above 6 MB). Larger videos should be hosted externally and linked from a
gallery item ("External URL" source).

## 5. Disable public sign-ups

Authentication → Providers → Email: turn **OFF** "Allow new users to sign up".
There is no public registration and no customer accounts — creation of the
administrator account happens only in the dashboard (next step). Optionally
also disable "Confirm email" for the admin user (or confirm via the email).

## 6. Create the first administrator (manual bootstrap)

Authorization is proven by the database, never by URL tricks or user metadata:

1. Authentication → Users → **Add user**: email + a strong password for the
   studio administrator. (Untick "Auto Confirm" is fine either way — confirm
   the user if prompted.)
2. SQL editor — insert the profile row (replace the UUID with the new user's
   id from Authentication → Users):

   ```sql
   insert into public.admin_profiles (user_id, role, display_name)
   values ('THE-USER-UUID', 'admin', 'Studio Administrator');
   ```

3. Sign in: open the public site and click/tap the **logo 4 times within
   ~2.5 seconds** (discovery only — not security), or visit `/admin/login`
   directly. Enter the credentials. `requireAdmin()` verifies the JWT **and**
   the `admin_profiles` row on every server action; a valid Auth user without
   the row is signed back out.

To add a second administrator later, repeat steps 1–2. To revoke access,
delete the `admin_profiles` row (the Auth user then has no admin rights).

## 7. Media rules the CMS enforces

- Images: JPEG/PNG/WebP/AVIF up to 6 MB (direct upload with progress).
- Videos: MP4/WebM up to 50 MB (resumable TUS upload with progress above
  6 MB). Supabase's Free plan caps stored files at 1 GB total — prefer
  short clips, or host long videos externally and link them.
- Every upload gets a random UUID storage path in `media-private` and a
  `media_assets` **draft** row. Nothing is public until "Publish" is clicked
  in Media Library (which moves the object to `media-public`).
- Upload integrity: the bytes are stored first, the object is verified in
  storage, and only then is metadata registered. If registration fails, the
  uploaded object is removed again (no orphans); a duplicate registration for
  the same object is treated idempotently. Bucket moves (publish/unpublish)
  use compensating rollbacks and never report success when a storage step
  fails; media deletion removes storage first (with an in-memory backup for
  rollback) and refuses to run while anything still references the file.
- Dependency protection: publishing a project requires its cover and every
  attached media item to be published in the public bucket; publishing a
  blog post or gallery item validates its selected media the same way.
  Unpublishing media is blocked while any published project cover/gallery,
  gallery item, blog cover or team photo still uses it — the admin message
  names the exact content to unpublish or detach first.

## 8. Smoke tests after setup

1. Home page shows departments/projects from the database.
2. Submit the contact form → row appears in `public.inquiries`
   (`status = 'new'`) and under Admin → Inquiries after login.
3. Admin → Projects: publish a draft → it appears on `/work` without redeploy
   (publishing revalidates `/work`, the case-study route and `/sitemap.xml`).
4. Admin → Media Library: upload an image → Publish → attach as a project
   cover → check `/work/<slug>`.
5. Admin → Gallery: create an item from published media (or an external
   video URL) → Publish → visible on `/gallery` with working lightbox.
6. Try `/admin` while logged out → redirected to `/admin/login`.
7. Try signing in with a non-admin Auth user → rejected with an explanatory
   message.

## 9. RLS troubleshooting

- **"new row violates row-level security policy"** on admin writes: the
  signed-in user has no `admin_profiles` row with `role='admin'` (check §6),
  or you are testing with the anon key from the SQL editor as `anon`.
- **Public pages empty but no errors**: seed not applied, or rows are
  `draft`/`is_active=false`. Check Table Editor filters.
- **Enquiry form returns 503**: env vars missing in that deployment (build-
  time!). Set them and redeploy.
- **Upload fails with 403**: bucket policies require an admin JWT — uploads
  only work from the logged-in admin UI (by design).
- Never "fix" RLS by disabling it or adding permissive policies; every table
  ships with explicit anon/admin policies in migration 0001.

## 10. Running the RLS tests

`supabase/tests/rls_tests.sql` validates RLS enablement, key constraints and
bucket visibility, and documents the full anon/authenticated/admin matrix.
It has **not been run** against a live project yet. To verify:

```bash
npx supabase start        # local stack (Docker) — or use a scratch cloud project
npx supabase db reset     # applies migrations + seed
npx supabase test db supabase/tests
```

Expect the three PASS notices, then extend the harness section with
role-simulation assertions (toggle `SET LOCAL ROLE` + JWT claims) before
considering RLS "tested". Record results in `PHASE_STATUS.md`.

## 11. Deployment checklist

- [ ] Env vars set in host dashboard; redeploy after changing them
- [ ] Sign-ups disabled; first admin created + profile row inserted
- [ ] `/admin` redirects to login when logged out; login works for the admin
- [ ] Enquiry test submission lands in Admin → Inquiries
- [ ] Publish/unpublish a project and a gallery item; confirm public changes
- [ ] `supabase/tests/rls_tests.sql` executed on a scratch project
