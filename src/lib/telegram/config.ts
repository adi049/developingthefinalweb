import "server-only";

/**
 * Telegram bot configuration (server-only).
 * TELEGRAM_ALLOWED_USER_IDS is a comma-separated list of numeric Telegram
 * user IDs. Authorization is by immutable user ID only — never username.
 */
export interface TelegramConfig {
  token: string | null;
  webhookSecret: string | null;
  allowedUserIds: Set<number>;
  configured: boolean;
}

export function getTelegramConfig(): TelegramConfig {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim() || null;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim() || null;
  const allowedUserIds = new Set<number>(
    (process.env.TELEGRAM_ALLOWED_USER_IDS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n) && n > 0),
  );
  return { token, webhookSecret, allowedUserIds, configured: token !== null && allowedUserIds.size > 0 };
}

export function isAuthorizedTelegramUser(userId: number | undefined): boolean {
  if (userId === undefined) return false;
  return getTelegramConfig().allowedUserIds.has(userId);
}
