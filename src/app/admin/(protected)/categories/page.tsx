import {
  listBlogCategoriesAdmin,
  listGalleryCategoriesAdmin,
  listPortfolioCategoriesAdmin,
} from "@/lib/admin/queries";
import {
  deleteBlogCategory,
  deleteGalleryCategory,
  deletePortfolioCategory,
  saveBlogCategory,
  saveGalleryCategory,
  savePortfolioCategory,
} from "@/lib/admin/actions";
import { CategoryManager } from "@/components/admin/category-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const [portfolio, gallery, blog] = await Promise.all([
    listPortfolioCategoriesAdmin().catch(() => []),
    listGalleryCategoriesAdmin().catch(() => []),
    listBlogCategoriesAdmin().catch(() => []),
  ]);

  return (
    <div>
      <PageTitle
        eyebrow="Taxonomy"
        title="Categories"
        detail="Database-driven filters for the work grid, gallery and insights. Deleting a category is blocked while published content still uses it — reassign or archive that content first."
      />
      <div className="mt-8 space-y-10">
        <CategoryManager
          title="Portfolio categories"
          description="Filters on /work. New categories appear on the public site as soon as they are active."
          items={portfolio}
          table="portfolio_categories"
          entityType="portfolio_category"
          save={savePortfolioCategory}
          remove={deletePortfolioCategory}
          publicPath="/work"
        />
        <CategoryManager
          title="Gallery categories"
          description="Filters on the public /gallery. Inactive categories disappear from the filter row."
          items={gallery}
          table="gallery_categories"
          entityType="gallery_category"
          save={saveGalleryCategory}
          remove={deleteGalleryCategory}
          publicPath="/gallery"
        />
        <CategoryManager
          title="Blog categories"
          description="Filters on /insights. Deactivate to hide without deleting."
          items={blog}
          table="blog_categories"
          entityType="blog_category"
          save={saveBlogCategory}
          remove={deleteBlogCategory}
          publicPath="/insights"
        />
      </div>
    </div>
  );
}
