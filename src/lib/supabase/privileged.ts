import "server-only";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * SERVER-ONLY privileged Supabase client. (Enforced by the `server-only`
 * import above — this module throws if it ever reaches a browser bundle.)
 *
 * Uses the service-role key (`SUPABASE_SERVICE_ROLE_KEY`, a non-public
 * environment variable) so server routes can operate WITHOUT granting
 * anonymous access: enquiry insertion + rate limiting (`/api/enquiry`),
 * Luna AI (`/api/ai/*`), and the Telegram owner bot (`/api/telegram/webhook`).
 *
 * Safety rules:
 * - Import ONLY from server route handlers. Never import from client
 *   components, browser bundles, or admin actions.
 * - The key must never be copied into a `NEXT_PUBLIC_*` variable. This file
 *   is the ONLY place in `src/` that reads it (Phase 4 audit-verified).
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
