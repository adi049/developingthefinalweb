import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { AssistantError, getOrCreateSession, runAssistant } from "@/lib/ai/assistant";
import { createConfirmationAndSend } from "@/lib/telegram/confirmations";
import { checkAiRateLimits } from "@/lib/security/rate-limit";

/**
 * Natural-language owner conversation for the Telegram bot.
 *
 * Completely separate from the public website Luna AI: source "telegram"
 * unlocks the admin tool set, conversations persist under the owner's
 * Telegram user ID, and every publish/delete still requires an explicit
 * confirmation tap (see confirmations.ts). When OpenAI is not configured
 * the bot says so honestly and points at the slash commands — it never
 * fabricates answers.
 */

export async function runTelegramAi(
  priv: SupabaseClient,
  args: { telegramUserId: number; chatId: number; text: string },
): Promise<string> {
  if (!getAiEnvConfig().configured) {
    return "The AI assistant isn't connected yet (OPENAI_API_KEY is not set on the server), so I can't chat naturally. The slash commands still work: try /leads, /stats, /projects, /drafts or /status.";
  }
  try {
    // Per-owner identity limit + the same global daily budget as the web
    // assistant (bounds total OpenAI spend across every channel).
    const check = await checkAiRateLimits(priv, {
      ip: null,
      identity: `telegram:${args.telegramUserId}`,
      countGlobal: true,
    });
    if (!check.allowed) {
      return check.reason === "global"
        ? "The assistant has reached its daily usage limit. Slash commands like /leads and /stats still work."
        : "You're sending messages a bit fast — please wait a moment and try again.";
    }
  } catch {
    return "The assistant is temporarily unavailable (rate-limit store unreachable). Slash commands like /leads and /stats still work.";
  }

  const settings = await getAiSettings(priv);
  const sessionId = await getOrCreateSession(priv, "telegram", `telegram:${args.telegramUserId}`, {
    telegramUserId: args.telegramUserId,
    title: args.text,
  });
  try {
    const result = await runAssistant({
      priv,
      source: "telegram",
      sessionId,
      userText: args.text,
      settings,
      toolContext: {
        createConfirmation: async (req) =>
          createConfirmationAndSend({
            priv,
            chatId: args.chatId,
            requestedBy: args.telegramUserId,
            actionType: req.actionType,
            payload: req.payload,
            label: req.label,
          }),
      },
    });
    return result.text;
  } catch (err) {
    if (err instanceof AssistantError && err.code === "not_configured") {
      return "The AI assistant isn't connected yet, so I can't chat naturally. The slash commands still work: try /leads, /stats, /projects, /drafts or /status.";
    }
    return "I hit a problem completing that just now. Nothing was changed — please try again, or use a slash command (/leads, /stats, /drafts…).";
  }
}
