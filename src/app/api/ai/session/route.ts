import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { getOrCreateSession, loadHistory } from "@/lib/ai/assistant";

/**
 * GET /api/ai/session?visitorId=… — resume the visitor's conversation.
 * Returns { enabled:false } (200) when the assistant is unconfigured or
 * disabled so the chat UI can show the honest fallback state.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const visitorId = new URL(req.url).searchParams.get("visitorId")?.trim() ?? "";
  if (visitorId.length < 8 || visitorId.length > 128) {
    return Response.json({ enabled: false, code: "invalid_visitor" });
  }
  const priv = getPrivilegedSupabaseClient();
  if (!priv || !getAiEnvConfig().configured) {
    return Response.json({ enabled: false, code: "assistant_unavailable" });
  }
  const settings = await getAiSettings(priv);
  if (!settings.enabled) {
    return Response.json({ enabled: false, code: "assistant_disabled" });
  }
  try {
    const sessionId = await getOrCreateSession(priv, "web", visitorId, {});
    const messages = await loadHistory(priv, sessionId);
    return Response.json({
      enabled: true,
      sessionId,
      welcome: settings.welcomeMessage,
      messages,
    });
  } catch {
    return Response.json({ enabled: false, code: "session_unavailable" });
  }
}
