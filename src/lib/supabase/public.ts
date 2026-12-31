import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Cookie-free public (anon) client for published-content reads.
 * RLS restricts anon to published/active rows only, which keeps public
 * routes cacheable (no per-request cookie dependency). This module is safe
 * in any server context — it never touches `next/headers`.
 */
let publicClient: SupabaseClient | null = null;

export function getPublicSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!publicClient) {
    publicClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return publicClient;
}
