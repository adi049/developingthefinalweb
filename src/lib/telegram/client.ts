import "server-only";
import { getTelegramConfig } from "@/lib/telegram/config";
import type { InlineButton } from "@/lib/telegram/types";

/**
 * Tiny Telegram Bot API client (server-only, fetch-based).
 * Never throws to callers of best-effort helpers; core send functions
 * return {ok, ...} so callers decide. No token is ever logged.
 */

type ButtonRow = InlineButton[];

export interface TgFileInfo {
  fileId: string;
  fileSize: number | null;
}

const apiBase = () => {
  const { token } = getTelegramConfig();
  return token ? `https://api.telegram.org/bot${token}` : null;
};

async function call(method: string, payload: Record<string, unknown>): Promise<{ ok: boolean; description?: string; result?: unknown }> {
  const base = apiBase();
  if (!base) return { ok: false, description: "bot_not_configured" };
  try {
    const res = await fetch(`${base}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; description?: string; result?: unknown } | null;
    if (!res.ok || !json?.ok) {
      return { ok: false, description: json?.description ?? `http_${res.status}` };
    }
    return { ok: true, result: json.result };
  } catch {
    return { ok: false, description: "network_error" };
  }
}

export async function sendMessage(
  chatId: number,
  text: string,
  opts?: { buttons?: ButtonRow[]; parseMode?: "Markdown" | "HTML" },
): Promise<{ ok: boolean; description?: string }> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: text.slice(0, 4000),
    disable_web_page_preview: true,
  };
  if (opts?.parseMode) payload.parse_mode = opts.parseMode;
  if (opts?.buttons?.length) {
    payload.reply_markup = { inline_keyboard: opts.buttons.map((row) => row.map((b) => ({ text: b.text, callback_data: b.callback_data.slice(0, 64) })) ) };
  }
  const res = await call("sendMessage", payload);
  return { ok: res.ok, description: res.description };
}

/** Typing indicator — best effort, fire-and-forget safe. */
export async function sendChatAction(chatId: number): Promise<void> {
  await call("sendChatAction", { chat_id: chatId, action: "typing" });
}

export async function editMessageText(chatId: number, messageId: number, text: string, buttons?: ButtonRow[]): Promise<{ ok: boolean }> {
  const payload: Record<string, unknown> = {
    chat_id: chatId,
    message_id: messageId,
    text: text.slice(0, 4000),
    disable_web_page_preview: true,
  };
  if (buttons?.length) {
    payload.reply_markup = { inline_keyboard: buttons.map((row) => row.map((b) => ({ text: b.text, callback_data: b.callback_data.slice(0, 64) })) ) };
  }
  const res = await call("editMessageText", payload);
  return { ok: res.ok };
}

export async function answerCallbackQuery(id: string, text?: string): Promise<void> {
  await call("answerCallbackQuery", { callback_query_id: id, ...(text ? { text: text.slice(0, 200) } : {}) });
}

export async function sendPhoto(chatId: number, photo: string, caption?: string): Promise<{ ok: boolean; description?: string }> {
  const res = await call("sendPhoto", { chat_id: chatId, photo, ...(caption ? { caption: caption.slice(0, 1000) } : {}) });
  return { ok: res.ok, description: res.description };
}

export async function sendVideo(chatId: number, video: string, caption?: string): Promise<{ ok: boolean; description?: string }> {
  const res = await call("sendVideo", { chat_id: chatId, video, ...(caption ? { caption: caption.slice(0, 1000) } : {}) });
  return { ok: res.ok, description: res.description };
}

export async function getFile(fileId: string): Promise<TgFileInfo | null> {
  const res = await call("getFile", { file_id: fileId });
  if (!res.ok) return null;
  const result = res.result as { file_id?: string; file_size?: number } | undefined;
  if (!result?.file_id) return null;
  return { fileId: result.file_id, fileSize: result.file_size ?? null };
}

/** Download a bot-hosted file as bytes. Returns null on any failure. */
export async function downloadFile(filePath: string): Promise<Uint8Array | null> {
  const { token } = getTelegramConfig();
  if (!token) return null;
  try {
    const res = await fetch(`https://api.telegram.org/file/bot${token}/${filePath}`, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

export async function deleteMessage(chatId: number, messageId: number): Promise<void> {
  await call("deleteMessage", { chat_id: chatId, message_id: messageId });
}
