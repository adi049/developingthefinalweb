import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * SERVER-ONLY privileged Supabase client.
 *
 * Uses the service-role key (`SUPABASE_SERVICE_ROLE_KEY`, a non-public
 * environment variable) so the public enquiry route can insert inquiries and
 * consume the database-backed rate limiter WITHOUT granting anonymous INSERT
 * access on `public.inquiries`.
 *
 * Safety rules:
 * - Import ONLY from server route handlers (currently `/api/enquiry`).
 *   Never import from client components, browser bundles, or admin actions.
 * - The key must never be copied into a `NEXT_PUBLIC_*` variable.
 * - Admin dashboard operations keep using authenticated cookie sessions + RLS
 *   (`createServerSupabaseClient`) — this client is not an admin backdoor.
 */

let privilegedClient: SupabaseClient | null = null;

export function isPrivilegedSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function getPrivilegedSupabaseClient(): SupabaseClient | null {
  if (!isPrivilegedSupabaseConfigured()) return null;

  if (!privilegedClient) {
    privilegedClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
  }

  return privilegedClient;
}
