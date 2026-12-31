"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye } from "lucide-react";
import type { AdminMediaRow } from "@/lib/admin/queries";
import type { BlogCategory, BlogPost } from "@/lib/types";
import { savePost, setPostStatus } from "@/lib/admin/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import { AdminButton, AdminField, StatusBadge, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

/** Body is stored as blocks; admin edits plain paragraphs separated by blank lines (`## `, `- ` supported). */
function blocksToText(body: string[]): string {
  return body.join("\n\n");
}
function textToBlocks(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => b.replace(/\n/g, " "));
}

export function BlogForm({ post, categories, media }: { post: BlogPost | null; categories: BlogCategory[]; media: AdminMediaRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const isNew = !post;

  const [form, setForm] = useState({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    bodyText: post ? blocksToText(post.body) : "",
    categoryId: post?.categoryId ?? (categories[0]?.id as string | undefined) ?? "",
    author: post?.author ?? "",
    coverMediaId: null as string | null,
    featured: post?.featured ?? false,
    status: (post?.status as "draft" | "published" | "archived") ?? "draft",
    publishedAt: post?.publishedAt ? post.publishedAt.slice(0, 10) : "",
    seoTitle: post?.seoTitle ?? "",
    seoDescription: post?.seoDescription ?? "",
  });
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const payload = useMemo(
    () => ({
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      body: textToBlocks(form.bodyText),
      categoryId: form.categoryId || null,
      author: form.author,
      coverMediaId: form.coverMediaId,
      featured: form.featured,
      status: form.status,
      publishedAt: form.publishedAt,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
    }),
    [form],
  );

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const handleSave = () =>
    run(async () => {
      const res = await savePost(post?.id ?? null, payload);
      if (res.ok && isNew) router.push("/admin/blog");
      return res;
    }, form.status === "published" ? "Article published — live in Insights." : "Article saved as draft.");

  return (
    <div className="space-y-8">
      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Article details">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-ink">Article</h2>
          {post && <StatusBadge status={post.status ?? "draft"} />}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <AdminField label="Title *">
            <input value={form.title} onChange={(e) => set("title", e.target.value)} className={adminInputClass} placeholder="Article title" />
          </AdminField>
          <AdminField label="Slug" hint="Blank = generated from title.">
            <input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={adminInputClass} placeholder="article-slug" />
          </AdminField>
          <AdminField label="Category">
            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={cn(adminInputClass, "appearance-none")} aria-label="Article category">
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Author *">
            <input value={form.author} onChange={(e) => set("author", e.target.value)} className={adminInputClass} placeholder="e.g. Aaditya Kumar" />
          </AdminField>
          <AdminField label="Publish date" hint="Used when published. Blank = now.">
            <input type="date" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} className={adminInputClass} />
          </AdminField>
          <label className="flex items-end gap-2.5 pb-1 text-sm font-medium text-ink">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[#9f1239]" />
            Featured article
          </label>
          <div className="md:col-span-2">
            <AdminField label="Excerpt *">
              <textarea rows={3} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={adminTextareaClass} placeholder="Two or three sentences used on cards and search results…" />
            </AdminField>
          </div>
          <div className="md:col-span-2">
            <AdminField label="Body *" hint="Blank line = new paragraph. Start a line with ## for a subheading, - for a list item.">
              <textarea rows={16} value={form.bodyText} onChange={(e) => set("bodyText", e.target.value)} className={cn(adminTextareaClass, "font-mono text-[13px] leading-relaxed")} placeholder={"Opening paragraph…\n\n## A subheading\n\n- A list item"} />
            </AdminField>
          </div>
          <AdminField label="SEO title">
            <input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={adminInputClass} />
          </AdminField>
          <AdminField label="SEO description">
            <input value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={adminInputClass} />
          </AdminField>
          <div className="md:col-span-2">
            <p className="mb-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink uppercase">Status</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Article status">
              {(["draft", "published", "archived"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={form.status === s}
                  onClick={() => set("status", s)}
                  className={cn(
                    "rounded-full border px-4.5 py-2 font-cinzel text-[11px] font-bold tracking-[0.16em] uppercase capitalize transition-all",
                    form.status === s ? "border-abyss bg-abyss text-ivory" : "border-ink/20 text-ink-soft hover:border-gold",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-6">
          <AdminButton loading={pending} onClick={handleSave}>{isNew ? "Create Article" : "Save Article"}</AdminButton>
          {post && post.status !== "published" && (
            <AdminButton variant="dark" loading={pending} onClick={() => run(() => setPostStatus(post.id!, "published"), "Article published.")}>
              Publish Now
            </AdminButton>
          )}
          {post?.status === "published" && (
            <Link href={`/insights/${post.slug}`} className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-600/30 px-5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-emerald-700 uppercase transition-colors hover:bg-emerald-600/8">
              <Eye className="h-4 w-4" aria-hidden /> Preview Public Page
            </Link>
          )}
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Cover image">
        <h2 className="font-display text-xl font-bold text-ink">Cover image</h2>
        <p className="mt-1.5 text-sm text-ink-soft">Optional. Pick published media from the library.</p>
        <div className="mt-5">
          <MediaPicker media={media} value={form.coverMediaId} onChange={(id) => set("coverMediaId", id)} kindFilter="image" />
        </div>
      </section>
    </div>
  );
}
