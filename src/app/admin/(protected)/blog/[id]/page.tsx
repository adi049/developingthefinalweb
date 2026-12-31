import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { listBlogCategoriesAdmin, listMediaAdmin, listPostsAdmin } from "@/lib/admin/queries";
import { BlogForm } from "@/components/admin/blog-form";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [posts, categories, media] = await Promise.all([
    listPostsAdmin().catch(() => []),
    listBlogCategoriesAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
  ]);
  const post = posts.find((p) => p.id === id) ?? null;
  if (!post) notFound();

  return (
    <div>
      <Link href="/admin/blog" className="mb-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink-soft uppercase transition-colors hover:text-gold-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All articles
      </Link>
      <PageTitle eyebrow={`/${post.slug}`} title={post.title} detail="Edits revalidate the article page, the insights index and the sitemap." />
      <div className="mt-8">
        <BlogForm post={post} categories={categories} media={media} />
      </div>
    </div>
  );
}
