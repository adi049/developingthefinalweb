import { z } from "zod";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { AssistantError, getOrCreateSession, runAssistant, logUsage } from "@/lib/ai/assistant";
import { consumeRateLimit, hashIdentifier } from "@/lib/security/rate-limit";

/**
 * POST /api/ai/chat — streaming Luna AI endpoint (SSE).
 *
 * Request:  { visitorId, sessionId?, message, newSession? }
 * Response: text/event-stream with JSON events:
 *   {type:"delta", text} | {type:"done", sessionId} | {type:"error", error, retryable}
 * Pre-stream failures (unconfigured/disabled/rate-limited/invalid) return
 * honest JSON errors so the client can show fallbacks + retry.
 *
 * Rate limiting is database-backed (consume_ai_rate_limit RPC) keyed by a
 * SHA-256 hash of the visitor id.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  visitorId: z.string().trim().min(8).max(128),
  sessionId: z.string().uuid().optional(),
  message: z.string().trim().min(1).max(2000),
  newSession: z.boolean().optional().default(false),
});

const UNAVAILABLE = {
  ok: false,
  code: "assistant_unavailable",
  error: "Luna AI is not available right now. You can still reach the studio on WhatsApp, phone or email.",
};

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, code: "invalid_json", error: "Invalid request body." }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, code: "invalid_request", error: "Please check your message and try again." }, { status: 422 });
  }
  const { visitorId, sessionId: requestedSessionId, message, newSession } = parsed.data;

  const priv = getPrivilegedSupabaseClient();
  const envCfg = getAiEnvConfig();
  if (!priv || !envCfg.configured) {
    return Response.json(UNAVAILABLE, { status: 503 });
  }
  const settings = await getAiSettings(priv);
  if (!settings.enabled) {
    await logUsage(priv, { sessionId: requestedSessionId ?? null, source: "web", model: envCfg.model, status: "disabled" });
    return Response.json({ ...UNAVAILABLE, error: "Luna AI is temporarily paused. You can still reach the studio on WhatsApp, phone or email." }, { status: 503 });
  }

  // Database-backed rate limiting (fail closed on infrastructure errors).
  let allowed = false;
  try {
    allowed = await consumeRateLimit(priv, "consume_ai_rate_limit", hashIdentifier(visitorId), 10, 120);
  } catch {
    return Response.json({ ok: false, code: "temporarily_unavailable", error: "The assistant is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }
  if (!allowed) {
    await logUsage(priv, { sessionId: requestedSessionId ?? null, source: "web", model: envCfg.model, status: "rate_limited", errorCode: "rate_limit" });
    return Response.json({ ok: false, code: "rate_limited", error: "You're sending messages a bit fast — please wait a moment and try again." }, { status: 429 });
  }

  // Resolve session (validate ownership when the client passes one back).
  let sessionId = requestedSessionId ?? null;
  if (sessionId) {
    const { data: owned } = await priv
      .from("chat_sessions")
      .select("id")
      .eq("id", sessionId)
      .eq("channel", "web")
      .eq("visitor_id", visitorId)
      .eq("status", "active")
      .maybeSingle();
    if (!owned) sessionId = null;
  }
  if (!sessionId) {
    try {
      sessionId = await getOrCreateSession(priv, "web", visitorId, { forceNew: newSession, title: message });
    } catch {
      return Response.json(UNAVAILABLE, { status: 503 });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };
      try {
        await runAssistant({
          priv,
          source: "web",
          sessionId: sessionId as string,
          userText: message,
          settings,
          toolContext: {},
          onDelta: (delta) => send({ type: "delta", text: delta }),
        });
        send({ type: "done", sessionId });
      } catch (err) {
        const code = err instanceof AssistantError ? err.code : "unknown_error";
        send({
          type: "error",
          code,
          retryable: code !== "not_configured",
          error: "Luna AI hit a problem completing that reply. You can retry, or reach the studio directly on WhatsApp or phone.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
