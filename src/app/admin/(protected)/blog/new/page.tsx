import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listBlogCategoriesAdmin, listMediaAdmin } from "@/lib/admin/queries";
import { BlogForm } from "@/components/admin/blog-form";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const [categories, media] = await Promise.all([
    listBlogCategoriesAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
  ]);
  return (
    <div>
      <Link href="/admin/blog" className="mb-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink-soft uppercase transition-colors hover:text-gold-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All articles
      </Link>
      <PageTitle eyebrow="Insights" title="New article" detail="Blank lines separate paragraphs. Start a block with ## for a subheading or - for a list item." />
      <div className="mt-8">
        <BlogForm post={null} categories={categories} media={media} />
      </div>
    </div>
  );
}
