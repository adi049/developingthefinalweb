import { listBlogCategoriesAdmin, listPostsAdmin } from "@/lib/admin/queries";
import { BlogManager } from "@/components/admin/blog-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const [posts, categories] = await Promise.all([
    listPostsAdmin().catch(() => []),
    listBlogCategoriesAdmin().catch(() => []),
  ]);
  return (
    <div>
      <PageTitle
        eyebrow="Insights"
        title="Blog & Insights"
        detail="Articles, excerpts, covers and SEO. Publishing updates /insights and the sitemap immediately; drafts stay private."
      />
      <div className="mt-8">
        <BlogManager posts={posts} categories={categories} />
      </div>
    </div>
  );
}
