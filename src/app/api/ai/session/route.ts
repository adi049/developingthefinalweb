import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { getOrCreateSession, loadHistory } from "@/lib/ai/assistant";
import { checkAiRateLimits, clientIpFromHeaders } from "@/lib/security/rate-limit";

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
  // Anti-abuse: session creation is DB write surface. Composite identity+IP
  // limiting (no global budget — resuming spends no model tokens). Any
  // failure fails closed into the honest unavailable state.
  try {
    const check = await checkAiRateLimits(priv, {
      ip: clientIpFromHeaders(req.headers),
      identity: visitorId,
      countGlobal: false,
    });
    if (!check.allowed) {
      return Response.json({ enabled: false, code: "rate_limited" });
    }
  } catch {
    return Response.json({ enabled: false, code: "session_unavailable" });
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
