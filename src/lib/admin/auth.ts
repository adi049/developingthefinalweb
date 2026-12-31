import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface AdminProfile {
  userId: string;
  email: string;
  role: string;
  displayName: string;
}

/**
 * Centralized server-side authorization (brief §10).
 * Verifies BOTH a valid Supabase Auth session (getUser validates the JWT)
 * AND an explicit `admin_profiles` row whose role is `admin`.
 * User metadata is never trusted as proof of administrator status.
 * Returns null when unauthenticated/unauthorized/not-configured.
 */
export async function getAdminProfile(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) return null;

    const { data: profile, error } = await supabase
      .from("admin_profiles")
      .select("user_id, role, display_name")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error || !profile) return null;
    if (profile.role !== "admin") return null;

    return {
      userId: user.id,
      email: user.email ?? "",
      role: profile.role as string,
      displayName: (profile.display_name as string) ?? user.email ?? "Administrator",
    };
  } catch {
    return null;
  }
}

/** For server actions / route handlers: throws a redirect to login when not an admin. */
export async function requireAdmin(): Promise<AdminProfile> {
  const admin = await getAdminProfile();
  if (!admin) redirect("/admin/login?error=unauthorized");
  return admin;
}

/**
 * Records an administrator operation. Never include passwords, tokens or
 * other secrets here — only action names, entity types/ids and safe details.
 */
export async function logActivity(
  admin: AdminProfile,
  action: string,
  entityType: string,
  entityId?: string | null,
  details?: Record<string, unknown>,
) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.from("activity_logs").insert({
      admin_user_id: admin.userId,
      admin_email: admin.email,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      details: details ?? {},
    });
  } catch {
    // Logging must never break the primary operation.
  }
}
