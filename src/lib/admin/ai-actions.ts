"use server";

import { z } from "zod";
import { logActivity, requireAdmin } from "@/lib/admin/auth";
import { adminDb } from "@/lib/admin/queries";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { AssistantError, getOrCreateSession, runAssistant } from "@/lib/ai/assistant";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";

/**
 * AI Manager server actions. Every action re-verifies the admin session
 * ( JWT + admin_profiles role) and writes through the normal
 * authenticated client + RLS. The one exception is the test-runner, which
 * (like the public chat route) must use the server-side privileged client
 * to persist the test conversation — it runs only after requireAdmin().
 * API keys are never returned to the browser.
 */

const settingsSchema = z.object({
  enabled: z.boolean(),
  welcomeMessage: z.string().trim().min(1).max(500),
  instructions: z.string().trim().max(5000),
});

export async function saveAiSettingsAction(input: { enabled: boolean; welcomeMessage: string; instructions: string }) {
  const admin = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Please check the settings and try again." };
  }
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("ai_settings")
    .update({
      enabled: parsed.data.enabled,
      welcome_message: parsed.data.welcomeMessage,
      instructions: parsed.data.instructions,
      updated_by: admin.userId,
    })
    .eq("id", 1)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    return { ok: false as const, error: "Settings couldn't be saved. If the Phase 3 migration hasn't been applied yet, apply 20260101000004 first." };
  }
  await logActivity(admin, "ai_settings.update", "ai_settings", "1");
  return { ok: true as const };
}

const handoffStatusSchema = z.enum(["new", "contacted", "closed"]);

export async function updateHandoffStatusAction(id: string, status: string) {
  const admin = await requireAdmin();
  const parsed = handoffStatusSchema.safeParse(status);
  if (!parsed.success || !id) return { ok: false as const, error: "Invalid handoff status." };
  const supabase = await adminDb();
  const { error } = await supabase.from("human_handoff_requests").update({ status: parsed.data }).eq("id", id);
  if (error) return { ok: false as const, error: "Couldn't update that handoff request." };
  await logActivity(admin, "handoff.status", "human_handoff_requests", id, { status: parsed.data });
  return { ok: true as const };
}

export async function runAiTestAction(input: { message: string; sessionId?: string | null; forceNew?: boolean }) {
  const admin = await requireAdmin();
  const message = (input.message ?? "").trim();
  if (!message || message.length > 2000) {
    return { ok: false as const, error: "Type a test message first (up to 2000 characters)." };
  }
  const priv = getPrivilegedSupabaseClient();
  if (!priv || !getAiEnvConfig().configured) {
    return { ok: false as const, error: "OpenAI isn't configured on the server yet (OPENAI_API_KEY missing), so test responses can't run." };
  }
  const visitorId = `admin:${admin.userId}`;
  let sessionId: string | null = input.sessionId ?? null;
  if (sessionId) {
    const { data } = await priv
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("channel", "admin_test")
      .eq("visitor_id", visitorId)
      .eq("status", "active")
      .maybeSingle();
    if (!data) sessionId = null;
  }
  if (!sessionId) {
    try {
      sessionId = await getOrCreateSession(priv, "admin_test", visitorId, { forceNew: Boolean(input.forceNew), title: message });
    } catch {
      return { ok: false as const, error: "Couldn't create a test conversation. Is the Phase 3 migration applied?" };
    }
  }
  try {
    const settings = await getAiSettings(priv);
    const result = await runAssistant({
      priv,
      source: "admin_test",
      sessionId,
      userText: message,
      settings,
      toolContext: {},
    });
    await logActivity(admin, "ai.test_run", "chat_sessions", sessionId);
    return { ok: true as const, text: result.text, sessionId, model: result.model, toolCalls: result.toolCalls, totalTokens: result.totalTokens };
  } catch (err) {
    const code = err instanceof AssistantError ? err.code : "unknown_error";
    return { ok: false as const, error: `Test run failed (${code}). Check the usage log below for details.` };
  }
}
