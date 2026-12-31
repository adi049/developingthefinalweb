"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CloudUpload, Loader2 } from "lucide-react";
import * as Tus from "tus-js-client";
import { createClient } from "@/lib/supabase/client";
import { registerMedia } from "@/lib/admin/actions";
import { MEDIA_LIMITS } from "@/lib/admin/media-limits";
import { useToast } from "@/components/admin/toast";

const TUS_THRESHOLD = 6 * 1024 * 1024;
const ALLOWED = [...MEDIA_LIMITS.allowedImage, ...MEDIA_LIMITS.allowedVideo];

interface UploadState {
  name: string;
  progress: number;
  status: "uploading" | "registering" | "done" | "error";
  error?: string;
}

function extOf(name: string) {
  const m = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return m?.[1] ?? "bin";
}

/**
 * Media uploader (brief §7):
 * - Images & files ≤ 6 MB: direct XHR upload to the private bucket with progress.
 * - Files > 6 MB: Supabase TUS resumable upload with progress.
 * - Objects land at random UUID paths in `media-private`; a media_assets row
 *   (status=draft) is registered only after the bytes are safely stored.
 *   Unpublished media is therefore never publicly reachable.
 */
export function UploadWidget({ onUploaded }: { onUploaded?: (id: string) => void }) {
  const router = useRouter();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<UploadState[]>([]);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFile(file: File) {
    const id = `${file.name}-${Date.now()}`;
    const fail = (message: string) => {
      setUploads((u) => u.map((x) => (x.name === id ? { ...x, status: "error", error: message } : x)));
      toast(message, "error");
    };
    setUploads((u) => [{ name: id, progress: 0, status: "uploading" }, ...u]);

    if (!ALLOWED.includes(file.type)) return fail(`“${file.name}”: unsupported type ${file.type || "unknown"}. Allowed: JPEG, PNG, WebP, AVIF, MP4, WebM.`);
    const isVideo = file.type.startsWith("video/");
    const limit = isVideo ? MEDIA_LIMITS.videoMaxBytes : MEDIA_LIMITS.imageMaxBytes;
    if (file.size > limit) return fail(`“${file.name}” exceeds the ${isVideo ? "video" : "image"} limit of ${Math.round(limit / 1048576)} MB.`);

    const path = `${crypto.randomUUID()}.${extOf(file.name)}`;
    let uploadedPath: string | null = path;
    const cleanupUploadedObject = async (): Promise<boolean> => {
      if (!uploadedPath) return true;
      const { error } = await createClient().storage.from("media-private").remove([uploadedPath]);
      if (!error) uploadedPath = null;
      return !error;
    };
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
      if (!token || !url) return fail("No active admin session — please log in again.");

      const onProgress = (pct: number) =>
        setUploads((u) => u.map((x) => (x.name === id ? { ...x, progress: pct } : x)));

      if (file.size > TUS_THRESHOLD) {
        // Resumable TUS upload for larger files.
        await new Promise<void>((resolve, reject) => {
          const upload = new Tus.Upload(file, {
            endpoint: `${url}/storage/v1/upload/resumable`,
            retryDelays: [0, 1000, 3000, 5000],
            headers: { authorization: `Bearer ${token}`, apikey: anonKey },
            uploadDataDuringCreation: true,
            metadata: { bucketName: "media-private", objectName: path, contentType: file.type, cacheControl: "3600" },
            onProgress: (sent, total) => onProgress(total ? Math.round((sent / total) * 100) : 0),
            onError: (e) => reject(e),
            onSuccess: () => resolve(),
          });
          upload.start();
        });
      } else {
        // Direct upload with XHR progress events.
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", `${url}/storage/v1/object/media-private/${path}`);
          xhr.setRequestHeader("authorization", `Bearer ${token}`);
          xhr.setRequestHeader("apikey", anonKey);
          xhr.setRequestHeader("content-type", file.type);
          xhr.setRequestHeader("x-upsert", "false");
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
          };
          xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
          xhr.onerror = () => reject(new Error("Network error during upload"));
          xhr.send(file);
        });
      }

      setUploads((u) => u.map((x) => (x.name === id ? { ...x, status: "registering", progress: 100 } : x)));
      const dims = await probeDimensions(file);
      const result = await registerMedia({
        title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Untitled media",
        bucket: "media-private",
        storagePath: path,
        kind: isVideo ? "video" : "image",
        mimeType: file.type,
        fileSize: file.size,
        altText: "",
        caption: "",
        width: dims?.width ?? null,
        height: dims?.height ?? null,
      });
      if (!result.ok) {
        const cleaned = await cleanupUploadedObject();
        return fail(
          cleaned
            ? `${result.error} The uploaded file was removed from storage, so nothing was left behind. Please try again.`
            : `${result.error} The uploaded file also could not be removed from storage — please contact the administrator before retrying.`,
        );
      }
      uploadedPath = null;
      setUploads((u) => u.map((x) => (x.name === id ? { ...x, status: "done" } : x)));
      toast(`Uploaded “${file.name}” as a draft.`);
      onUploaded?.(result.id ?? "");
      router.refresh();
    } catch (err) {
      const cleaned = await cleanupUploadedObject().catch(() => false);
      const base = err instanceof Error ? err.message : "Upload failed.";
      fail(
        cleaned
          ? `${base} Any partially uploaded file was removed from storage.`
          : `${base} A partially uploaded file could not be removed from storage — please contact the administrator before retrying.`,
      );
    }
  }

  function probeDimensions(file: File): Promise<{ width: number; height: number } | null> {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      if (file.type.startsWith("image/")) {
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve({ width: img.naturalWidth, height: img.naturalHeight }); };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } else if (file.type.startsWith("video/")) {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve({ width: video.videoWidth, height: video.videoHeight }); };
        video.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        video.src = url;
      } else resolve(null);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          Array.from(e.dataTransfer.files).forEach((f) => void uploadFile(f));
        }}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed px-6 py-10 text-center transition-all duration-300 ${
          dragOver ? "border-gold bg-gold/10" : "border-ink/20 bg-surface hover:border-gold/60"
        }`}
      >
        <CloudUpload className="h-9 w-9 text-gold" aria-hidden />
        <span className="font-display text-lg font-bold text-ink">Upload media</span>
        <span className="max-w-sm text-sm text-ink-soft">
          Drop files or click to browse. Images up to 6 MB upload directly; larger files (to 50 MB) use resumable
          uploads. JPEG · PNG · WebP · AVIF · MP4 · WebM. Everything starts as a private draft.
        </span>
        <span className="mt-1 font-cinzel text-[10px] font-bold tracking-[0.24em] text-crimson uppercase">Stored at random UUID paths — filenames are never trusted</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED.join(",")}
        multiple
        className="sr-only"
        aria-label="Choose media files to upload"
        onChange={(e) => {
          Array.from(e.target.files ?? []).forEach((f) => void uploadFile(f));
          e.target.value = "";
        }}
      />
      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2.5" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.name} className="rounded-2xl border border-line bg-surface px-5 py-3.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium text-ink">{u.name.replace(/-\d+$/, "")}</span>
                {u.status === "uploading" && <span className="shrink-0 font-mono text-xs text-ink-faint">{u.progress}%</span>}
                {u.status === "registering" && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-ink-faint">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Finishing…
                  </span>
                )}
                {u.status === "done" && <span className="shrink-0 font-mono text-xs text-emerald-700">Draft saved</span>}
                {u.status === "error" && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-crimson">
                    <AlertCircle className="h-4 w-4" aria-hidden /> Failed
                  </span>
                )}
              </div>
              {(u.status === "uploading" || u.status === "registering") && (
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/8" role="progressbar" aria-valuenow={u.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Upload progress for ${u.name}`}>
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8a5f14] via-gold-bright to-crimson transition-[width] duration-200"
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              )}
              {u.status === "error" && u.error && <p className="mt-2 text-xs leading-relaxed text-crimson">{u.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
