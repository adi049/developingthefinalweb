/** Shared upload constraints (client + server). Lives outside the `"use server"`
 * actions module because Next.js only allows async-function exports there. */
export const MEDIA_LIMITS = {
  imageMaxBytes: 6 * 1024 * 1024,
  videoMaxBytes: 50 * 1024 * 1024, // uploads go through TUS; Free-plan storage cap still applies (see docs)
  allowedImage: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  allowedVideo: ["video/mp4", "video/webm"],
};
