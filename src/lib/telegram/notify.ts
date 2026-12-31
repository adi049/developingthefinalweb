import "server-only";
import { getPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { getTelegramConfig } from "@/lib/telegram/config";
import { sendMessage } from "@/lib/telegram/client";

/**
 * Owner notifications (server-only).
 *
 * Sends an operational message to every authorized Telegram owner ID and
 * records each attempt in telegram_notification_logs. This function NEVER
 * throws: enquiry/handoff flows call it after their primary write and a
 * Telegram outage must never affect the visitor-facing outcome.
 */
export async function notifyOwners(eventType: string, text: string): Promise<{ sent: number; failed: number }> {
  const { allowedUserIds } = getTelegramConfig();
  let sent = 0;
  let failed = 0;
  const priv = getPrivilegedSupabaseClient();

  for (const chatId of allowedUserIds) {
    let ok = false;
    let errorCode: string | null = null;
    try {
      const res = await sendMessage(chatId, text);
      ok = res.ok;
      if (!ok) errorCode = (res.description ?? "send_failed").slice(0, 120);
    } catch {
      ok = false;
      errorCode = "send_exception";
    }
    if (ok) sent += 1;
    else failed += 1;

    if (priv) {
      try {
        await priv.from("telegram_notification_logs").insert({
          event_type: eventType.slice(0, 80),
          chat_id: chatId,
          success: ok,
          error_code: errorCode,
        });
      } catch {
        /* audit logging must never break notification fan-out */
      }
    }
  }
  return { sent, failed };
}
