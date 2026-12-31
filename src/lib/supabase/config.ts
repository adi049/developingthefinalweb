/**
 * Supabase environment resolution.
 * Public values only in NEXT_PUBLIC_* vars. The anon/publishable key is safe
 * for browsers ONLY because Row Level Security governs every table.
 * The service-role key is intentionally NOT read here: it exists only in
 * `SUPABASE_SERVICE_ROLE_KEY`, is read solely by the server-only privileged
 * client (`@/lib/supabase/privileged`, used by the enquiry route), and must
 * never be prefixed with NEXT_PUBLIC_ or shipped to the browser.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "";

/** True only when both public credentials are present. */
export function isSupabaseConfigured(): boolean {
  return supabaseUrl.length > 0 && supabaseAnonKey.length > 0;
}

/**
 * Local seed fallback is permitted ONLY in development (before the owner has
 * connected Supabase). In production, missing config yields empty results —
 * never silent stale data (Phase 2 brief §13).
 */
export function allowsLocalFallback(): boolean {
  return process.env.NODE_ENV !== "production";
}

let warned = false;
export function warnSupabaseUnavailable(context: string) {
  if (!warned) {
    warned = true;
    console.warn(
      `[ManagedByLuna] Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY missing). ` +
        `Repository "${context}" serving ${allowsLocalFallback() ? "LOCAL SEED DATA (development fallback)" : "EMPTY production results"}. ` +
        `See docs/SUPABASE_SETUP.md.`,
    );
  }
}
