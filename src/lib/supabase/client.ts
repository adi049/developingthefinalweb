"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl, isSupabaseConfigured } from "@/lib/supabase/config";

/** Browser client (cookie-based sessions via @supabase/ssr). */
export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see docs/SUPABASE_SETUP.md).");
  }
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
