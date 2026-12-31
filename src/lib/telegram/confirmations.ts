import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendMessage } from "@/lib/telegram/client";
import {
  deleteMediaIfUnreferenced,
  publishGalleryItem,
  publishMediaAsset,
  publishProject,
} from "@/lib/admin/publish";

/**
 * Expiring, single-use confirmation tokens for every publishing/destructive
 * Telegram action.
 *
 * Security properties:
 * - The callback payload carries a random 24-byte token; only its SHA-256
 *   hash is stored in the database.
 * - Tokens expire after 15 minutes and can be consumed exactly once
 *   (atomic UPDATE ... WHERE consumed_at IS NULL AND expires_at > now()).
 * - Only the Telegram user who requested the action can confirm it.
 * - The AI (tools.ts) can only *request* these — execution happens here,
 *   after an explicit owner tap. The model can never publish directly.
 */

export type ConfirmationActionType =
  | "publish_media"
  | "publish_project"
  | "publish_gallery_item"
  | "delete_media"
  | "delete_project";

export interface ConfirmationRow {
  id: string;
  token_hash: string;
  action_type: ConfirmationActionType;
  payload: Record<string, unknown>;
  requested_by: number;
  expires_at: string;
  consumed_at: string | null;
  created_at: string;
}

const TOKEN_TTL_MINUTES = 15;

export function hashConfirmationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

interface CreateArgs {
  priv: SupabaseClient;
  chatId: number;
  requestedBy: number;
  actionType: ConfirmationActionType;
  payload: Record<string, unknown>;
  label: string;
}

/** Creates a confirmation row and sends Confirm/Cancel buttons to the owner. */
export async function createConfirmationAndSend(args: CreateArgs): Promise<{ id: string }> {
  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MINUTES * 60_000).toISOString();
  const { data, error } = await args.priv
    .from("telegram_action_confirmations")
    .insert({
      token_hash: hashConfirmationToken(token),
      action_type: args.actionType,
      payload: args.payload,
      requested_by: args.requestedBy,
      expires_at: expiresAt,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("confirmation_create_failed");

  const label = args.label.slice(0, 300);
  const res = await sendMessage(args.chatId, `Confirm required (expires in ${TOKEN_TTL_MINUTES} minutes):\n${label}`, {
    buttons: [[
      { text: "Confirm", callback_data: `cf:${token}` },
      { text: "Cancel", callback_data: `cx:${token}` },
    ]],
  });
  if (!res.ok) {
    // Roll back so a confirmation the owner never saw cannot linger usable.
    await args.priv.from("telegram_action_confirmations").delete().eq("id", data.id);
    throw new Error("confirmation_send_failed");
  }
  return { id: data.id as string };
}

/** Reads a confirmation by raw callback token (does not consume it). */
export async function peekConfirmation(priv: SupabaseClient, token: string): Promise<ConfirmationRow | null> {
  const { data } = await priv
    .from("telegram_action_confirmations")
    .select("*")
    .eq("token_hash", hashConfirmationToken(token))
    .maybeSingle();
  return (data as ConfirmationRow | null) ?? null;
}

/**
 * Atomically consumes a confirmation. Returns the row only when it exists,
 * belongs to the requesting user, is unexpired and has not been used.
 */
export async function consumeConfirmation(priv: SupabaseClient, token: string, requestedBy: number): Promise<ConfirmationRow | null> {
  const { data } = await priv
    .from("telegram_action_confirmations")
    .update({ consumed_at: new Date().toISOString() })
    .eq("token_hash", hashConfirmationToken(token))
    .eq("requested_by", requestedBy)
    .is("consumed_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("*")
    .maybeSingle();
  return (data as ConfirmationRow | null) ?? null;
}

function payloadId(row: ConfirmationRow, key: string): string | null {
  const v = row.payload?.[key];
  return typeof v === "string" && v ? v : null;
}

/**
 * Executes a consumed confirmation. Generic publish/delete actions only —
 * Telegram media-upload finalization lives in media.ts (it also creates
 * and publishes the matching gallery item). Every branch is idempotent:
 * replays are filtered by the single-use token before reaching here.
 */
export async function executeConfirmation(priv: SupabaseClient, row: ConfirmationRow): Promise<{ ok: boolean; reason: string }> {
  switch (row.action_type) {
    case "publish_project": {
      const id = payloadId(row, "projectId");
      if (!id) return { ok: false, reason: "Missing project reference." };
      const r = await publishProject(priv, id);
      return r.ok ? { ok: true, reason: "Project published." } : { ok: false, reason: r.reason ?? "Publishing failed." };
    }
    case "publish_gallery_item": {
      const id = payloadId(row, "galleryItemId");
      if (!id) return { ok: false, reason: "Missing gallery item reference." };
      const r = await publishGalleryItem(priv, id);
      return r.ok ? { ok: true, reason: "Gallery item published." } : { ok: false, reason: r.reason ?? "Publishing failed." };
    }
    case "publish_media": {
      const id = payloadId(row, "mediaId");
      if (!id) return { ok: false, reason: "Missing media reference." };
      const r = await publishMediaAsset(priv, id);
      if (!r.ok) return { ok: false, reason: r.reason ?? "Publishing failed." };
      const uploadId = payloadId(row, "telegramUploadId");
      if (uploadId) {
        await priv.from("telegram_media_uploads").update({ status: "published", media_asset_id: id }).eq("id", uploadId);
      }
      return { ok: true, reason: "Media published." };
    }
    case "delete_media": {
      const id = payloadId(row, "mediaId");
      if (!id) return { ok: false, reason: "Missing media reference." };
      const r = await deleteMediaIfUnreferenced(priv, id);
      return r.ok ? { ok: true, reason: "Media deleted." } : { ok: false, reason: r.reason ?? "Delete failed." };
    }
    case "delete_project": {
      const id = payloadId(row, "projectId");
      if (!id) return { ok: false, reason: "Missing project reference." };
      const { error } = await priv.from("projects").delete().eq("id", id);
      if (error) return { ok: false, reason: "Database delete failed. Nothing was deleted." };
      return { ok: true, reason: "Project deleted." };
    }
    default:
      return { ok: false, reason: "Unknown confirmation action." };
  }
}
