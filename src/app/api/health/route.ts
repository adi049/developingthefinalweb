import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { getTelegramConfig } from "@/lib/telegram/config";

/**
 * GET /api/health — deployment health check. Reports configuration
 * booleans only; never any secret values.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const priv = getPrivilegedSupabaseClient();
  const ai = getAiEnvConfig();
  const telegram = getTelegramConfig();
  let aiEnabled: boolean | null = null;
  if (priv) {
    try {
      aiEnabled = (await getAiSettings(priv)).enabled;
    } catch {
      aiEnabled = null;
    }
  }
  return Response.json({
    ok: true,
    timestamp: new Date().toISOString(),
    checks: {
      supabase: priv !== null,
      aiConfigured: ai.configured,
      aiModel: ai.model,
      aiEnabled,
      telegramConfigured: telegram.configured,
    },
  });
}
