import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side (service-role) publish operations shared by the Telegram
 * control center and AI tools. Mirrors the Phase 2 admin guards in
 * actions.ts: nothing goes live with media that is not both published
 * and in the public bucket, and storage moves never report success on
 * partial failure.
 */

export interface PublishCheck {
  ok: boolean;
  reason?: string;
}

async function mediaIsPublic(priv: SupabaseClient, mediaId: string | null | undefined): Promise<boolean> {
  if (!mediaId) return true;
  const { data, error } = await priv
    .from("media_assets")
    .select("id, status, bucket")
    .eq("id", mediaId)
    .maybeSingle();
  if (error || !data) return false;
  return data.status === "published" && data.bucket === "media-public";
}

/** A project may go live only when its cover and every attached gallery
 *  media item are published + public. */
export async function validateProjectPublishable(priv: SupabaseClient, projectId: string): Promise<PublishCheck> {
  const { data: project, error } = await priv
    .from("projects")
    .select("id, title, cover_media_id, status")
    .eq("id", projectId)
    .maybeSingle();
  if (error || !project) return { ok: false, reason: "Project not found." };

  if (!(await mediaIsPublic(priv, project.cover_media_id))) {
    return {
      ok: false,
      reason: `“${project.title}” cannot be published yet: its cover media is not published in the public bucket. Publish the cover media first (Media Library or Telegram).`,
    };
  }

  const { data: attached } = await priv
    .from("project_media")
    .select("media_id")
    .eq("project_id", projectId);
  for (const row of attached ?? []) {
    if (!(await mediaIsPublic(priv, row.media_id))) {
      return {
        ok: false,
        reason: `“${project.title}” cannot be published yet: one of its attached media items is not published in the public bucket. Publish that media first.`,
      };
    }
  }
  return { ok: true };
}

export async function publishProject(priv: SupabaseClient, projectId: string): Promise<PublishCheck> {
  const check = await validateProjectPublishable(priv, projectId);
  if (!check.ok) return check;
  const { error } = await priv.from("projects").update({ status: "published" }).eq("id", projectId);
  if (error) return { ok: false, reason: "Database update failed. Nothing was published." };
  return { ok: true };
}

export async function validateGalleryItemPublishable(priv: SupabaseClient, galleryItemId: string): Promise<PublishCheck> {
  const { data: item, error } = await priv
    .from("gallery_items")
    .select("id, title, media_id, source_type")
    .eq("id", galleryItemId)
    .maybeSingle();
  if (error || !item) return { ok: false, reason: "Gallery item not found." };
  if (item.source_type === "upload" && !(await mediaIsPublic(priv, item.media_id))) {
    return {
      ok: false,
      reason: `“${item.title}” cannot be published yet: its media is not published in the public bucket.`,
    };
  }
  return { ok: true };
}

export async function publishGalleryItem(priv: SupabaseClient, galleryItemId: string): Promise<PublishCheck> {
  const check = await validateGalleryItemPublishable(priv, galleryItemId);
  if (!check.ok) return check;
  const { error } = await priv.from("gallery_items").update({ status: "published" }).eq("id", galleryItemId);
  if (error) return { ok: false, reason: "Database update failed. Nothing was published." };
  return { ok: true };
}

/**
 * Publishes a media asset: verifies the storage object, moves it from
 * the private bucket to the public bucket (with compensating cleanup),
 * then updates metadata. Never reports success on partial failure.
 */
export async function publishMediaAsset(priv: SupabaseClient, mediaId: string): Promise<PublishCheck> {
  const { data: media, error } = await priv
    .from("media_assets")
    .select("id, title, bucket, storage_path, status, kind, mime_type, file_size")
    .eq("id", mediaId)
    .maybeSingle();
  if (error || !media) return { ok: false, reason: "Media asset not found." };
  if (media.status === "published" && media.bucket === "media-public") return { ok: true };

  const fromBucket = media.bucket;
  const toBucket = "media-public";
  const path = media.storage_path;

  // Verify source object exists.
  const { data: srcList, error: listErr } = await priv.storage.from(fromBucket).list(path.replace(/\/[^/]*$/, ""), { search: path.split("/").pop() ?? path });
  const srcExists = !listErr && (srcList ?? []).some((o) => o.name === (path.split("/").pop() ?? path));
  if (!srcExists) {
    return { ok: false, reason: `Storage object for “${media.title}” was not found in ${fromBucket}. Re-upload it from the admin Media Library.` };
  }

  let moved = false;
  if (fromBucket !== toBucket) {
    const { data: blob, error: dlErr } = await priv.storage.from(fromBucket).download(path);
    if (dlErr || !blob) return { ok: false, reason: "Could not read the stored file. Nothing was published." };
    const buf = Buffer.from(await blob.arrayBuffer());
    const { error: upErr } = await priv.storage.from(toBucket).upload(path, buf, {
      contentType: media.mime_type || undefined,
      upsert: false,
    });
    if (upErr) return { ok: false, reason: "Storage upload to the public bucket failed. Nothing was published." };
    moved = true;
  }

  const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/${toBucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
  const { error: updErr } = await priv
    .from("media_assets")
    .update({ bucket: toBucket, status: "published", public_url: publicUrl })
    .eq("id", mediaId);

  if (updErr) {
    if (moved) {
      await priv.storage.from(toBucket).remove([path]).catch(() => undefined);
    }
    return { ok: false, reason: "Database update failed; the file move was rolled back. Nothing was published." };
  }

  if (moved) {
    const { error: rmErr } = await priv.storage.from(fromBucket).remove([path]);
    if (rmErr) {
      // Metadata is already public; surface honestly so the owner can clean up.
      return { ok: false, reason: "Published, but the private-bucket copy could not be removed — please remove it from the Media Library storage." };
    }
  }
  return { ok: true };
}

/** Deletes a media asset only when nothing references it (Phase 2 rule). */
export async function deleteMediaIfUnreferenced(priv: SupabaseClient, mediaId: string): Promise<PublishCheck> {
  const refs = await Promise.all([
    priv.from("projects").select("id", { count: "exact", head: true }).eq("cover_media_id", mediaId),
    priv.from("project_media").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    priv.from("gallery_items").select("id", { count: "exact", head: true }).eq("media_id", mediaId),
    priv.from("blog_posts").select("id", { count: "exact", head: true }).eq("cover_media_id", mediaId),
    priv.from("team_members").select("id", { count: "exact", head: true }).eq("photo_media_id", mediaId),
  ]);
  const total = refs.reduce((sum, r) => sum + (r.count ?? 0), 0);
  if (total > 0) {
    return { ok: false, reason: `This media is still referenced by ${total} item(s). Detach it in the admin dashboard first.` };
  }
  const { data: media } = await priv.from("media_assets").select("bucket, storage_path").eq("id", mediaId).maybeSingle();
  if (media) {
    const { error: rmErr } = await priv.storage.from(media.bucket).remove([media.storage_path]);
    if (rmErr) return { ok: false, reason: "Storage removal failed. Nothing was deleted." };
  }
  const { error } = await priv.from("media_assets").delete().eq("id", mediaId);
  if (error) return { ok: false, reason: "Database delete failed. Nothing was deleted." };
  return { ok: true };
}
