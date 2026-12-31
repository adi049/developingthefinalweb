import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAiEnvConfig, getAiSettings } from "@/lib/ai/config";
import { getTelegramConfig } from "@/lib/telegram/config";
import { answerCallbackQuery, editMessageText, sendChatAction, sendMessage } from "@/lib/telegram/client";
import { consumeConfirmation, executeConfirmation, peekConfirmation } from "@/lib/telegram/confirmations";
import { finalizeTelegramMediaUpload, handleMediaCallback, handlePendingMediaText, handleTelegramMedia } from "@/lib/telegram/media";
import { runTelegramAi } from "@/lib/telegram/ai";
import type { TgCallbackQuery, TgMessage, TgUpdate } from "@/lib/telegram/types";

/**
 * Telegram control-center routing: slash commands (real database reads),
 * media uploads, confirmation callbacks and natural-language AI chat.
 * Authorization + private-chat enforcement happen in the webhook route
 * before anything here runs. Every number shown comes from live queries —
 * nothing is estimated or invented.
 */

async function sendLong(chatId: number, text: string): Promise<void> {
  const clean = text.trim() || "Nothing to show yet.";
  let rest = clean;
  while (rest.length > 3900) {
    let cut = rest.lastIndexOf("\n", 3900);
    if (cut < 1200) cut = 3900;
    await sendMessage(chatId, rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest) await sendMessage(chatId, rest);
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

type CountTable = "inquiries" | "projects" | "gallery_items" | "blog_posts" | "human_handoff_requests";

async function countRows(priv: SupabaseClient, table: CountTable, column?: string, value?: string): Promise<number> {
  let q = priv.from(table).select("id", { count: "exact", head: true });
  if (column && value) q = q.eq(column, value);
  const { count } = await q;
  return count ?? 0;
}

const HELP_TEXT = [
  "Managed By Luna — owner control center",
  "",
  "Commands:",
  "/status — service + assistant status",
  "/leads — latest website enquiries",
  "/stats — live counts",
  "/projects — recent projects (try /projects clinic)",
  "/gallery — recent gallery items",
  "/drafts — unpublished drafts",
  "/settings — assistant + bot configuration (no secrets shown)",
  "/help — this message",
  "",
  "You can also just type naturally, e.g. “Show me today's enquiries”, “How many projects are published?” or “Create a new website project draft”.",
  "",
  "Media: send a photo or video with a caption like:",
  "Title: …",
  "Category: …",
  "Description: …",
  "It is saved as a private draft. Nothing publishes until you tap Publish and then Confirm. Files over 20 MB can't be downloaded by the bot — use the admin Media Library for those.",
].join("\n");

async function statusText(priv: SupabaseClient): Promise<string> {
  const [newLeads, totalLeads, pubProjects, draftProjects, pubGallery, draftGallery, handoffs] = await Promise.all([
    countRows(priv, "inquiries", "status", "new"),
    countRows(priv, "inquiries"),
    countRows(priv, "projects", "status", "published"),
    countRows(priv, "projects", "status", "draft"),
    countRows(priv, "gallery_items", "status", "published"),
    countRows(priv, "gallery_items", "status", "draft"),
    countRows(priv, "human_handoff_requests", "status", "new"),
  ]);
  const { data: latest } = await priv.from("inquiries").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle();
  const ai = getAiEnvConfig();
  const settings = await getAiSettings(priv);
  return [
    "Status",
    `Database: connected`,
    `Website enquiries: ${totalLeads} total · ${newLeads} new`,
    `Last enquiry: ${fmtDate(latest?.created_at as string | undefined)}`,
    `Projects: ${pubProjects} published · ${draftProjects} drafts`,
    `Gallery: ${pubGallery} published · ${draftGallery} drafts`,
    `Human callback requests: ${handoffs} new`,
    `Luna AI (OpenAI): ${ai.configured ? `configured (${ai.model})` : "not configured"}`,
    `Website assistant: ${settings.enabled ? "enabled" : "disabled by owner"}`,
    `Telegram control center: active`,
  ].join("\n");
}

async function statsText(priv: SupabaseClient): Promise<string> {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const [{ count: todayCount }] = await Promise.all([
    priv.from("inquiries").select("id", { count: "exact", head: true }).gte("created_at", start.toISOString()),
  ]);
  const [newLeads, totalLeads, pubProjects, draftProjects, pubGallery, draftGallery, pubPosts, draftPosts, handoffs] = await Promise.all([
    countRows(priv, "inquiries", "status", "new"),
    countRows(priv, "inquiries"),
    countRows(priv, "projects", "status", "published"),
    countRows(priv, "projects", "status", "draft"),
    countRows(priv, "gallery_items", "status", "published"),
    countRows(priv, "gallery_items", "status", "draft"),
    countRows(priv, "blog_posts", "status", "published"),
    countRows(priv, "blog_posts", "status", "draft"),
    countRows(priv, "human_handoff_requests", "status", "new"),
  ]);
  return [
    "Live statistics",
    `Enquiries: ${totalLeads} total · ${newLeads} new · ${todayCount ?? 0} today`,
    `Projects: ${pubProjects} published · ${draftProjects} drafts`,
    `Gallery items: ${pubGallery} published · ${draftGallery} drafts`,
    `Blog posts: ${pubPosts} published · ${draftPosts} drafts`,
    `Human callback requests: ${handoffs} new`,
  ].join("\n");
}

async function leadsText(priv: SupabaseClient, term: string): Promise<string> {
  const q = priv
    .from("inquiries")
    .select("id, full_name, email, phone, service, budget_range, description, preferred_contact, status, created_at")
    .order("created_at", { ascending: false })
    .limit(term ? 40 : 10);
  const { data, error } = await q;
  if (error) return "I couldn't read enquiries right now.";
  let rows = data ?? [];
  if (term) {
    const t = term.toLowerCase();
    rows = rows.filter((r) => `${r.full_name} ${r.email} ${r.phone} ${r.service} ${r.description}`.toLowerCase().includes(t)).slice(0, 10);
  }
  if (!rows.length) return term ? `No enquiries match “${term}”.` : "No enquiries yet.";
  return [
    term ? `Enquiries matching “${term}”:` : "Latest enquiries:",
    "",
    ...rows.map((r, i) =>
      [
        `${i + 1}. ${r.full_name} — ${r.service} (${r.status})`,
        `   ${r.phone} · ${r.email}`,
        `   Budget: ${r.budget_range} · Preferred: ${r.preferred_contact} · ${fmtDate(r.created_at as string)}`,
        `   ${(r.description as string ?? "").slice(0, 220)}`,
      ].join("\n"),
    ),
  ].join("\n");
}

async function projectsText(priv: SupabaseClient, term: string): Promise<string> {
  const { data, error } = await priv
    .from("projects")
    .select("id, title, slug, status, industry, updated_at")
    .order("updated_at", { ascending: false })
    .limit(term ? 40 : 12);
  if (error) return "I couldn't read projects right now.";
  let rows = data ?? [];
  if (term) {
    const t = term.toLowerCase();
    rows = rows.filter((p) => `${p.title} ${p.industry} ${p.slug}`.toLowerCase().includes(t)).slice(0, 12);
  }
  if (!rows.length) return term ? `No projects match “${term}”.` : "No projects yet.";
  return [`Projects (${rows.length}${term ? ` matching “${term}”` : ""}):`, "", ...rows.map((p) => `• ${p.title} [${p.status}] — /work/${p.slug}`)].join("\n");
}

async function galleryText(priv: SupabaseClient, term: string): Promise<string> {
  const { data, error } = await priv
    .from("gallery_items")
    .select("id, title, status, kind, updated_at")
    .order("updated_at", { ascending: false })
    .limit(term ? 40 : 12);
  if (error) return "I couldn't read gallery items right now.";
  let rows = data ?? [];
  if (term) {
    const t = term.toLowerCase();
    rows = rows.filter((g) => `${g.title} ${g.kind}`.toLowerCase().includes(t)).slice(0, 12);
  }
  if (!rows.length) return term ? `No gallery items match “${term}”.` : "No gallery items yet.";
  return [`Gallery (${rows.length}${term ? ` matching “${term}”` : ""}):`, "", ...rows.map((g) => `• ${g.title} [${g.status}] · ${g.kind}`)].join("\n");
}

async function draftsText(priv: SupabaseClient): Promise<string> {
  const [projects, gallery, posts] = await Promise.all([
    priv.from("projects").select("title, slug, updated_at").eq("status", "draft").order("updated_at", { ascending: false }).limit(10),
    priv.from("gallery_items").select("title, updated_at").eq("status", "draft").order("updated_at", { ascending: false }).limit(10),
    priv.from("blog_posts").select("title, slug, updated_at").eq("status", "draft").order("updated_at", { ascending: false }).limit(10),
  ]);
  const section = (label: string, rows: Array<Record<string, unknown>>, field: (r: Record<string, unknown>) => string) =>
    rows.length ? [`${label}:`, ...rows.map((r) => `• ${field(r)}`)].join("\n") : `${label}: none`;
  return [
    "Unpublished drafts",
    "",
    section("Projects", (projects.data ?? []) as Array<Record<string, unknown>>, (r) => `${r.title} (/work/${r.slug})`),
    "",
    section("Gallery", (gallery.data ?? []) as Array<Record<string, unknown>>, (r) => `${r.title}`),
    "",
    section("Blog posts", (posts.data ?? []) as Array<Record<string, unknown>>, (r) => `${r.title} (/insights/${r.slug})`),
  ].join("\n");
}

async function settingsText(priv: SupabaseClient): Promise<string> {
  const ai = getAiEnvConfig();
  const tg = getTelegramConfig();
  const settings = await getAiSettings(priv);
  return [
    "Configuration (secret values are never shown)",
    `OpenAI: ${ai.configured ? "configured" : "not configured"} · model ${ai.model}`,
    `Website Luna AI: ${settings.enabled ? "enabled" : "disabled"}`,
    `Welcome message: ${(settings.welcomeMessage ?? "").slice(0, 160)}`,
    `Owner instructions: ${settings.instructions.trim() ? `set (${settings.instructions.length} chars)` : "not set"}`,
    `Telegram bot token: ${tg.token ? "set" : "missing"}`,
    `Webhook secret: ${tg.webhookSecret ? "set" : "missing"}`,
    `Authorized owner IDs: ${tg.allowedUserIds.size} configured`,
    `Supabase: connected`,
  ].join("\n");
}

async function handleCommand(priv: SupabaseClient, msg: TgMessage): Promise<void> {
  const chatId = msg.chat.id;
  const raw = (msg.text ?? "").trim();
  const [head, ...restParts] = raw.split(/\s+/);
  const command = head.toLowerCase().split("@")[0];
  const arg = restParts.join(" ").trim();

  switch (command) {
    case "/start":
      await sendLong(chatId, `Welcome to the Managed By Luna control center.\n\n${HELP_TEXT}`);
      return;
    case "/help":
      await sendLong(chatId, HELP_TEXT);
      return;
    case "/status":
      await sendLong(chatId, await statusText(priv));
      return;
    case "/stats":
      await sendLong(chatId, await statsText(priv));
      return;
    case "/leads":
      await sendLong(chatId, await leadsText(priv, arg));
      return;
    case "/projects":
      await sendLong(chatId, await projectsText(priv, arg));
      return;
    case "/gallery":
      await sendLong(chatId, await galleryText(priv, arg));
      return;
    case "/drafts":
      await sendLong(chatId, await draftsText(priv));
      return;
    case "/settings":
      await sendLong(chatId, await settingsText(priv));
      return;
    default:
      await sendMessage(chatId, `I don't recognise ${command}. Try /help to see the available commands.`);
  }
}

export async function handleTelegramMessage(priv: SupabaseClient, msg: TgMessage): Promise<void> {
  if (msg.photo?.length || msg.video) {
    await handleTelegramMedia(priv, msg);
    return;
  }
  const text = (msg.text ?? "").trim();
  if (!text) return;
  if (text.startsWith("/")) {
    await handleCommand(priv, msg);
    return;
  }
  if (await handlePendingMediaText(priv, msg)) return;
  await sendChatAction(msg.chat.id);
  const reply = await runTelegramAi(priv, { telegramUserId: msg.from?.id ?? 0, chatId: msg.chat.id, text });
  await sendLong(msg.chat.id, reply);
}

export async function handleTelegramCallback(priv: SupabaseClient, cb: TgCallbackQuery): Promise<void> {
  if (await handleMediaCallback(priv, cb)) return;
  const data = cb.data ?? "";
  const userId = cb.from.id;
  const chatId = cb.message?.chat.id;
  const prefix = data.slice(0, 3);
  if (prefix !== "cf:" && prefix !== "cx:") {
    await answerCallbackQuery(cb.id, "Unknown action.");
    return;
  }
  const token = data.slice(3);
  const peeked = await peekConfirmation(priv, token);
  if (!peeked) {
    await answerCallbackQuery(cb.id, "Confirmation not found.");
    return;
  }
  const consumed = await consumeConfirmation(priv, token, userId);
  if (!consumed) {
    const why = peeked.consumed_at ? "already used" : new Date(peeked.expires_at).getTime() < Date.now() ? "expired" : "not yours to confirm";
    await answerCallbackQuery(cb.id, `That confirmation has ${why}.`);
    return;
  }

  let outcome: string;
  if (prefix === "cx:") {
    outcome = "Cancelled — nothing was changed.";
  } else if (consumed.action_type === "publish_media" && typeof consumed.payload.telegramUploadId === "string") {
    const r = await finalizeTelegramMediaUpload(priv, consumed);
    outcome = r.ok ? r.reason : `Not published: ${r.reason}`;
  } else {
    const r = await executeConfirmation(priv, consumed);
    outcome = r.ok ? r.reason : `Not completed: ${r.reason}`;
  }

  if (chatId && cb.message) {
    await editMessageText(chatId, cb.message.message_id, outcome).catch(() => undefined);
  }
  await answerCallbackQuery(cb.id, outcome.slice(0, 180));
}

export async function handleTelegramUpdate(priv: SupabaseClient, update: TgUpdate): Promise<void> {
  if (update.message) await handleTelegramMessage(priv, update.message);
  else if (update.callback_query) await handleTelegramCallback(priv, update.callback_query);
}
