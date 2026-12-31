import type { BlogPost } from "@/lib/types";

/** Reading time computed from the article's actual body content (~200 wpm). */
export function readingTimeMinutes(post: BlogPost): number {
  const words = post.body.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
