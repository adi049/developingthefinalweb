import "server-only";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/admin/validation";
import { MEDIA_LIMITS } from "@/lib/admin/media-limits";
import { deleteMediaIfUnreferenced, publishGalleryItem, publishMediaAsset } from "@/lib/admin/publish";
import {
  answerCallbackQuery,
  downloadFile,
  editMessageText,
  getFile,
  sendMessage,
  sendPhoto,
  sendVideo,
} from "@/lib/telegram/client";
import { createConfirmationAndSend, type ConfirmationRow } from "@/lib/telegram/confirmations";
import type { InlineButton, TgCallbackQuery, TgMessage } from "@/lib/telegram/types";

/**
 * Telegram media upload workflow (draft-first, confirmation-gated):
 *
 *   photo/video → auth (webhook layer) → size/format validation → download
 *   → private Supabase storage + draft media_asset → metadata/category
 *   → owner preview → explicit confirmation token → publish (media moves
 *   to the public bucket, then its gallery item is created + published).
 *
 * Telegram's Bot API only lets a bot download files up to 20 MB; anything
 * larger is honestly rejected here and must use the admin Media Library.
 * A failed step never reports success, and re-sending the same file
 * (telegram_file_unique_id) never creates a duplicate.
 */

const TELEGRAM_DOWNLOAD_LIMIT = 20 * 1024 * 1024;

interface UploadRow {
  id: string;
  telegram_file_unique_id: string;
  telegram_file_id: string;
  chat_id: number;
  kind: "image" | "video";
  mime_type: string | null;
  file_size: number | null;
  title: string | null;
  category_label: string | null;
  description: string | null;
  media_asset_id: string | null;
  status: string;
}

interface ParsedCaption {
  title?: string;
  category?: string;
  description?: string;
}

export function parseMediaCaption(caption: string | undefined): ParsedCaption {
  const text = (caption ?? "").trim();
  const out: ParsedCaption = {};
  if (!text) return out;
  const labelRe = /(title|category|description)\s*:\s*([^\n]+)/gi;
  let m: RegExpExecArray | null;
  let found = false;
  while ((m = labelRe.exec(text)) !== null) {
    found = true;
    const key = m[1].toLowerCase() as "title" | "category" | "description";
    const value = m[2].trim();
    if (value && !out[key]) out[key] = value.slice(0, key === "description" ? 1000 : 200);
  }
  if (!found) {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines[0]) out.title = lines[0].slice(0, 200);
    if (lines.length > 1) out.description = lines.slice(1).join("\n").slice(0, 1000);
  }
  return out;
}

interface DetectedMedia {
  mimeType: string;
  extension: string;
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let s = "";
  for (let i = start; i < end && i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function detectMedia(bytes: Uint8Array, kind: "image" | "video", declaredMime?: string): DetectedMedia | null {
  if (kind === "image") {
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { mimeType: "image/jpeg", extension: "jpg" };
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { mimeType: "image/png", extension: "png" };
    if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") return { mimeType: "image/webp", extension: "webp" };
    if (ascii(bytes, 4, 8) === "ftyp" && ["avif", "avis", "mif1", "msf1"].includes(ascii(bytes, 8, 12))) return { mimeType: "image/avif", extension: "avif" };
    return null;
  }
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return { mimeType: "video/webm", extension: "webm" };
  if (ascii(bytes, 4, 8) === "ftyp") return { mimeType: "video/mp4", extension: "mp4" };
  const declared = (declaredMime ?? "").toLowerCase();
  if (MEDIA_LIMITS.allowedVideo.includes(declared)) {
    return { mimeType: declared, extension: declared === "video/webm" ? "webm" : "mp4" };
  }
  return null;
}

async function fetchUploadByUnique(priv: SupabaseClient, uniqueId: string): Promise<UploadRow | null> {
  const { data } = await priv.from("telegram_media_uploads").select("*").eq("telegram_file_unique_id", uniqueId).maybeSingle();
  return (data as UploadRow | null) ?? null;
}

async function fetchUpload(priv: SupabaseClient, id: string): Promise<UploadRow | null> {
  const { data } = await priv.from("telegram_media_uploads").select("*").eq("id", id).maybeSingle();
  return (data as UploadRow | null) ?? null;
}

async function latestAwaitingUpload(priv: SupabaseClient, chatId: number): Promise<UploadRow | null> {
  const { data } = await priv
    .from("telegram_media_uploads")
    .select("*")
    .eq("chat_id", chatId)
    .eq("status", "awaiting_info")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as UploadRow | null) ?? null;
}

interface GalleryCategoryRow { id: string; name: string; slug: string }

async function listGalleryCategories(priv: SupabaseClient): Promise<GalleryCategoryRow[]> {
  const { data } = await priv.from("gallery_categories").select("id, name, slug").eq("is_active", true).order("sort_order");
  return (data ?? []) as GalleryCategoryRow[];
}

async function resolveGalleryCategory(priv: SupabaseClient, label: string | null | undefined): Promise<GalleryCategoryRow | null> {
  const value = (label ?? "").trim();
  if (!value) return null;
  const cats = await listGalleryCategories(priv);
  const slug = slugify(value);
  return cats.find((c) => c.slug === slug || c.name.toLowerCase() === value.toLowerCase()) ?? null;
}

function missingFields(upload: UploadRow, category: GalleryCategoryRow | null): string[] {
  const missing: string[] = [];
  if (!upload.title?.trim()) missing.push("Title");
  if (!category) missing.push(upload.category_label?.trim() ? `a recognised Category (no gallery category matches “${upload.category_label}”)` : "Category");
  if (!upload.description?.trim()) missing.push("Description");
  if (!upload.media_asset_id) missing.push("the stored file");
  return missing;
}

async function summaryText(priv: SupabaseClient, upload: UploadRow): Promise<string> {
  const category = await resolveGalleryCategory(priv, upload.category_label);
  const size = upload.file_size ? `${(upload.file_size / (1024 * 1024)).toFixed(1)} MB` : "unknown size";
  return [
    "Draft preview — not published yet.",
    `Title: ${upload.title || "—"}`,
    `Category: ${category ? category.name : upload.category_label || "—"}`,
    `Description: ${upload.description || "—"}`,
    `Type: ${upload.kind} · ${upload.mime_type || "unknown format"} · ${size}`,
    `Status: ${upload.status}`,
  ].join("\n");
}

function mediaButtons(uploadId: string): InlineButton[][] {
  return [
    [
      { text: "Preview", callback_data: `tgm:preview:${uploadId}` },
      { text: "Edit details", callback_data: `tgm:edit:${uploadId}` },
    ],
    [
      { text: "Publish", callback_data: `tgm:publish:${uploadId}` },
      { text: "Cancel", callback_data: `tgm:cancel:${uploadId}` },
    ],
  ];
}

async function sendPreview(priv: SupabaseClient, upload: UploadRow, chatId: number): Promise<void> {
  const text = await summaryText(priv, upload);
  const buttons = mediaButtons(upload.id);
  let sent = false;
  try {
    if (upload.kind === "image") {
      const r = await sendPhoto(chatId, upload.telegram_file_id, text);
      sent = r.ok;
    } else {
      const r = await sendVideo(chatId, upload.telegram_file_id, text);
      sent = r.ok;
    }
  } catch {
    sent = false;
  }
  if (!sent) {
    await sendMessage(chatId, text, { buttons });
    return;
  }
  await sendMessage(chatId, "Use the buttons below to publish, edit or cancel this draft.", { buttons });
}

const INFO_FORMAT = [
  "Please reply with the missing details in this format:",
  "Title: …",
  "Category: …",
  "Description: …",
  "You can include just the parts that are missing.",
].join("\n");

async function askForMissing(priv: SupabaseClient, upload: UploadRow, chatId: number): Promise<void> {
  const category = await resolveGalleryCategory(priv, upload.category_label);
  const missing = missingFields(upload, category);
  const cats = await listGalleryCategories(priv);
  await sendMessage(
    chatId,
    [
      "Saved as a private draft. I still need:",
      missing.length ? missing.map((m) => `• ${m}`).join("\n") : "• final confirmation",
      cats.length ? `\nGallery categories: ${cats.map((c) => c.name).join(", ")}` : "",
      INFO_FORMAT,
    ].filter(Boolean).join("\n"),
  );
}

/** Handles an incoming photo/video message from an authorized owner. */
export async function handleTelegramMedia(priv: SupabaseClient, msg: TgMessage): Promise<void> {
  const chatId = msg.chat.id;
  const photo = msg.photo?.length ? msg.photo[msg.photo.length - 1] : undefined;
  const video = msg.video;
  const file = photo ?? video;
  if (!file || !msg.from) return;
  const kind: "image" | "video" = photo ? "image" : "video";
  const parsed = parseMediaCaption(msg.caption);

  const existing = await fetchUploadByUnique(priv, file.file_unique_id);
  if (existing) {
    if (existing.status === "published") {
      await sendMessage(chatId, "This file was already received and published — nothing was duplicated.");
    } else if (existing.status === "cancelled" || existing.status === "rejected") {
      await sendMessage(chatId, "This file is marked cancelled/rejected, so it was not reused. Send it again through the admin Media Library if you still need it.");
    } else if (existing.status === "awaiting_info") {
      await askForMissing(priv, existing, chatId);
    } else {
      await sendPreview(priv, existing, chatId);
    }
    return;
  }

  const fileInfo = await getFile(file.file_id);
  if (!fileInfo) {
    await sendMessage(chatId, "I couldn't read that file from Telegram, so nothing was saved. Please try sending it again, or use the admin Media Library.");
    return;
  }
  const declaredSize = fileInfo.fileSize ?? (photo?.file_size ?? video?.file_size ?? null);
  if (declaredSize !== null && declaredSize > TELEGRAM_DOWNLOAD_LIMIT) {
    await priv.from("telegram_media_uploads").insert({
      telegram_file_unique_id: file.file_unique_id,
      telegram_file_id: file.file_id,
      chat_id: chatId,
      kind,
      mime_type: video?.mime_type ?? null,
      file_size: declaredSize,
      title: parsed.title ?? null,
      category_label: parsed.category ?? null,
      description: parsed.description ?? null,
      status: "rejected",
    });
    await sendMessage(chatId, "That file is over Telegram's 20 MB bot-download limit, so it was not downloaded. Please upload larger files from the admin Media Library instead.");
    return;
  }

  // Claim the unique file id first — duplicate deliveries become no-ops.
  const { data: claimed, error: claimError } = await priv
    .from("telegram_media_uploads")
    .insert({
      telegram_file_unique_id: file.file_unique_id,
      telegram_file_id: file.file_id,
      chat_id: chatId,
      kind,
      mime_type: video?.mime_type ?? null,
      file_size: declaredSize,
      title: parsed.title ?? null,
      category_label: parsed.category ?? null,
      description: parsed.description ?? null,
      status: "pending",
    })
    .select("*")
    .single();
  if (claimError || !claimed) {
    const raced = await fetchUploadByUnique(priv, file.file_unique_id);
    if (raced) {
      await sendPreview(priv, raced, chatId);
      return;
    }
    await sendMessage(chatId, "I couldn't save that upload. Nothing was published — please try again or use the admin Media Library.");
    return;
  }
  const upload = claimed as UploadRow;

  const reject = async (message: string) => {
    await priv.from("telegram_media_uploads").update({ status: "rejected" }).eq("id", upload.id);
    await sendMessage(chatId, message);
  };

  const bytes = await downloadFile(fileInfo.fileId);
  if (!bytes) {
    await reject("The download from Telegram failed, so nothing was saved or published. Please re-send the file or use the admin Media Library.");
    return;
  }
  if (bytes.byteLength > TELEGRAM_DOWNLOAD_LIMIT) {
    await reject("That file exceeds Telegram's 20 MB bot-download limit, so it was not stored. Please use the admin Media Library for larger files.");
    return;
  }
  const detected = detectMedia(bytes, kind, video?.mime_type);
  const allowed = detected && (kind === "image" ? MEDIA_LIMITS.allowedImage.includes(detected.mimeType) : MEDIA_LIMITS.allowedVideo.includes(detected.mimeType));
  if (!detected || !allowed) {
    await reject("That format isn't supported. Send a JPEG, PNG, WebP or AVIF image, or an MP4/WebM video.");
    return;
  }

  const now = new Date();
  const storagePath = `telegram/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${detected.extension}`;
  const { error: storageError } = await priv.storage.from("media-private").upload(storagePath, Buffer.from(bytes), {
    contentType: detected.mimeType,
    upsert: false,
  });
  if (storageError) {
    await reject("Storage upload failed, so nothing was saved or published. Please try again or use the admin Media Library.");
    return;
  }

  const title = parsed.title || `Telegram upload ${upload.id.slice(0, 8)}`;
  const description = parsed.description || title;
  const { data: media, error: mediaError } = await priv
    .from("media_assets")
    .insert({
      title,
      bucket: "media-private",
      storage_path: storagePath,
      public_url: null,
      kind,
      mime_type: detected.mimeType,
      file_size: bytes.byteLength,
      width: photo?.width ?? video?.width ?? null,
      height: photo?.height ?? video?.height ?? null,
      alt_text: title,
      caption: description,
      status: "draft",
    })
    .select("id")
    .single();
  if (mediaError || !media) {
    await priv.storage.from("media-private").remove([storagePath]).catch(() => undefined);
    await reject("The draft media record couldn't be created (the stored file was cleaned up). Nothing was published — please retry or use the admin Media Library.");
    return;
  }

  const { data: updated } = await priv
    .from("telegram_media_uploads")
    .update({
      media_asset_id: media.id,
      mime_type: detected.mimeType,
      file_size: bytes.byteLength,
      title,
      description,
      status: "pending",
    })
    .eq("id", upload.id)
    .select("*")
    .single();
  const saved = (updated as UploadRow | null) ?? { ...upload, media_asset_id: media.id as string, mime_type: detected.mimeType, file_size: bytes.byteLength, title, description };

  const category = await resolveGalleryCategory(priv, saved.category_label);
  if (missingFields(saved, category).length > 0) {
    await priv.from("telegram_media_uploads").update({ status: "awaiting_info" }).eq("id", saved.id);
    await askForMissing(priv, { ...saved, status: "awaiting_info" }, chatId);
    return;
  }
  await sendPreview(priv, saved, chatId);
}

/**
 * Handles a plain-text reply while a media upload awaits its details.
 * Returns true when the message was consumed as upload information.
 */
export async function handlePendingMediaText(priv: SupabaseClient, msg: TgMessage): Promise<boolean> {
  const text = (msg.text ?? "").trim();
  if (!text || text.startsWith("/")) return false;
  const upload = await latestAwaitingUpload(priv, msg.chat.id);
  if (!upload) return false;

  let parsed = parseMediaCaption(text);
  if (!parsed.title && !parsed.category && !parsed.description && text.includes("|")) {
    const parts = text.split("|").map((p) => p.trim());
    if (parts.length >= 2) parsed = { title: parts[0] || undefined, category: parts[1] || undefined, description: parts[2] || undefined };
  }
  if (!parsed.title && !parsed.category && !parsed.description) {
    await sendMessage(msg.chat.id, `I have a draft waiting for details.\n${INFO_FORMAT}`);
    return true;
  }

  const next: UploadRow = {
    ...upload,
    title: parsed.title ?? upload.title,
    category_label: parsed.category ?? upload.category_label,
    description: parsed.description ?? upload.description,
  };
  await priv.from("telegram_media_uploads").update({
    title: next.title,
    category_label: next.category_label,
    description: next.description,
  }).eq("id", upload.id);
  if (upload.media_asset_id) {
    await priv.from("media_assets").update({
      title: next.title ?? undefined,
      alt_text: next.title ?? undefined,
      caption: next.description ?? undefined,
    }).eq("id", upload.media_asset_id);
  }

  const category = await resolveGalleryCategory(priv, next.category_label);
  if (missingFields(next, category).length > 0) {
    await sendMessage(msg.chat.id, "Thanks — I still need a bit more:\n" + missingFields(next, category).map((m) => `• ${m}`).join("\n") + `\n${INFO_FORMAT}`);
    return true;
  }
  await priv.from("telegram_media_uploads").update({ status: "pending" }).eq("id", upload.id);
  await sendPreview(priv, { ...next, status: "pending" }, msg.chat.id);
  return true;
}

async function cleanupDraft(priv: SupabaseClient, upload: UploadRow): Promise<boolean> {
  if (!upload.media_asset_id) return true;
  // Remove any gallery drafts this workflow created for the media first.
  const { data: items } = await priv.from("gallery_items").select("id, status").eq("media_id", upload.media_asset_id);
  for (const item of items ?? []) {
    if (item.status === "draft") await priv.from("gallery_items").delete().eq("id", item.id);
  }
  const r = await deleteMediaIfUnreferenced(priv, upload.media_asset_id);
  return r.ok;
}

/** Routes tgm:* inline-button callbacks. Returns true when handled. */
export async function handleMediaCallback(priv: SupabaseClient, cb: TgCallbackQuery): Promise<boolean> {
  const data = cb.data ?? "";
  if (!data.startsWith("tgm:")) return false;
  const [, action, uploadId] = data.split(":");
  const chatId = cb.message?.chat.id;
  const userId = cb.from.id;
  if (!chatId || !uploadId) return false;

  const upload = await fetchUpload(priv, uploadId);
  if (!upload) {
    await answerCallbackQuery(cb.id, "Upload not found.");
    return true;
  }

  if (action === "preview") {
    if (upload.status === "published") {
      await sendMessage(chatId, "This upload is already published.");
    } else {
      await sendPreview(priv, upload, chatId);
    }
    await answerCallbackQuery(cb.id, "Preview sent.");
    return true;
  }

  if (action === "edit") {
    if (upload.status === "published") {
      await answerCallbackQuery(cb.id, "Already published — edit it in the admin dashboard.");
      return true;
    }
    await priv.from("telegram_media_uploads").update({ status: "awaiting_info" }).eq("id", upload.id);
    await sendMessage(chatId, `Editing draft “${upload.title || upload.id.slice(0, 8)}”.\n${INFO_FORMAT}`, { buttons: [mediaButtons(upload.id)[1]] });
    await answerCallbackQuery(cb.id, "Reply with the corrected details.");
    return true;
  }

  if (action === "publish") {
    if (upload.status === "published") {
      await answerCallbackQuery(cb.id, "Already published.");
      return true;
    }
    const category = await resolveGalleryCategory(priv, upload.category_label);
    if (missingFields(upload, category).length > 0 || !upload.media_asset_id) {
      await priv.from("telegram_media_uploads").update({ status: "awaiting_info" }).eq("id", upload.id);
      await askForMissing(priv, { ...upload, status: "awaiting_info" }, chatId);
      await answerCallbackQuery(cb.id, "Add the missing details first.");
      return true;
    }
    try {
      await createConfirmationAndSend({
        priv,
        chatId,
        requestedBy: userId,
        actionType: "publish_media",
        payload: { telegramUploadId: upload.id, mediaId: upload.media_asset_id },
        label: `Publish “${upload.title}” (${upload.kind}) to the public gallery.`,
      });
      await answerCallbackQuery(cb.id, "Tap Confirm to publish.");
    } catch {
      await answerCallbackQuery(cb.id, "Could not prepare publishing.");
      await sendMessage(chatId, "I couldn't prepare the publish confirmation, so nothing was published. Please try again.");
    }
    return true;
  }

  if (action === "cancel") {
    if (upload.status === "published") {
      await answerCallbackQuery(cb.id, "Already published — manage it in the admin dashboard.");
      return true;
    }
    const cleaned = await cleanupDraft(priv, upload);
    await priv.from("telegram_media_uploads").update({ status: "cancelled" }).eq("id", upload.id);
    if (cb.message) {
      await editMessageText(chatId, cb.message.message_id, `Cancelled: “${upload.title || "upload"}”. Nothing was published${cleaned ? "; the private draft was removed." : "; a private draft may remain in the Media Library for cleanup."}`);
    }
    await answerCallbackQuery(cb.id, "Cancelled.");
    return true;
  }

  await answerCallbackQuery(cb.id, "Unknown action.");
  return true;
}

/**
 * Finalizes a consumed publish confirmation for a Telegram media upload:
 * publishes the media to the public bucket, ensures its gallery item
 * exists with the confirmed metadata/category, then publishes the item.
 * Idempotent — safe to retry after a partial failure.
 */
export async function finalizeTelegramMediaUpload(priv: SupabaseClient, row: ConfirmationRow): Promise<{ ok: boolean; reason: string }> {
  const uploadId = typeof row.payload.telegramUploadId === "string" ? row.payload.telegramUploadId : null;
  const mediaId = typeof row.payload.mediaId === "string" ? row.payload.mediaId : null;
  if (!uploadId) return { ok: false, reason: "Missing upload reference." };
  const upload = await fetchUpload(priv, uploadId);
  if (!upload) return { ok: false, reason: "Upload not found." };
  if (upload.status === "published") return { ok: true, reason: "Already published." };

  const effectiveMediaId = upload.media_asset_id ?? mediaId;
  if (!effectiveMediaId) return { ok: false, reason: "No stored media is attached to this upload." };
  const category = await resolveGalleryCategory(priv, upload.category_label);
  if (!upload.title?.trim() || !upload.description?.trim() || !category) {
    await priv.from("telegram_media_uploads").update({ status: "awaiting_info" }).eq("id", upload.id);
    return { ok: false, reason: "Title, a recognised category and description are required before publishing. Reply to the bot with those details, then publish again." };
  }

  const pub = await publishMediaAsset(priv, effectiveMediaId);
  if (!pub.ok) {
    await priv.from("telegram_media_uploads").update({ status: "pending" }).eq("id", upload.id);
    return { ok: false, reason: pub.reason ?? "Media publishing failed; nothing was made public." };
  }

  const slug = slugify(upload.title) || "telegram-media";
  const { data: existingItem } = await priv
    .from("gallery_items")
    .select("id")
    .eq("media_id", effectiveMediaId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  let galleryItemId = existingItem?.id as string | undefined;
  const fields = {
    slug,
    title: upload.title,
    description: upload.description,
    caption: upload.description,
    alt_text: upload.title,
    category_id: category.id,
    source_type: "upload",
    kind: upload.kind,
    media_id: effectiveMediaId,
    status: "draft",
  };
  if (galleryItemId) {
    const { error } = await priv.from("gallery_items").update(fields).eq("id", galleryItemId);
    if (error) return { ok: false, reason: "The media is published, but updating its gallery item failed. Retry publishing from Telegram or the admin Gallery." };
  } else {
    const { data: created, error } = await priv.from("gallery_items").insert(fields).select("id").single();
    if (error || !created) {
      return { ok: false, reason: "The media is published, but its gallery item could not be created. Retry publishing from Telegram or finish it in the admin Gallery." };
    }
    galleryItemId = created.id as string;
  }

  const itemPub = await publishGalleryItem(priv, galleryItemId);
  if (!itemPub.ok) {
    return { ok: false, reason: `The media is published, but the gallery item is still a draft: ${itemPub.reason ?? "validation failed."} Retry publishing when ready.` };
  }
  await priv.from("telegram_media_uploads").update({ status: "published", media_asset_id: effectiveMediaId }).eq("id", upload.id);
  return { ok: true, reason: `“${upload.title}” is now published in the public gallery.` };
}
