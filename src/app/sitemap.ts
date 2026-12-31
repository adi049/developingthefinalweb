import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { departments, gallery, industries, posts, projects } from "@/lib/repositories";

/**
 * Generated sitemap — every public route, derived live from the repositories
 * (Supabase when configured). Admin actions revalidate this path on publish,
 * so newly created slugs appear without a rebuild.
 */
export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const [deptList, capabilities, projectList, postList, industryList] = await Promise.all([
    departments.list(),
    departments.listAllCapabilities(),
    projects.list(),
    posts.list(),
    industries.list(),
  ]);
  const galleryItems = await gallery.items().catch(() => []);

  return [
    entry("/", 1, "weekly"),
    entry("/about", 0.85),
    entry("/services", 0.95, "weekly"),
    ...deptList.map((d) => entry(`/services/${d.slug}`, 0.9)),
    ...capabilities.map(({ department, capability }) => entry(`/services/${department.slug}/${capability.slug}`, 0.75)),
    entry("/work", 0.95, "weekly"),
    ...projectList.map((p) => entry(`/work/${p.slug}`, 0.8)),
    ...(galleryItems.length ? [entry("/gallery", 0.85, "weekly")] : [entry("/gallery", 0.6, "weekly")]),
    entry("/industries", 0.85),
    ...industryList.map((i) => entry(`/industries/${i.slug}`, 0.7)),
    entry("/process", 0.8),
    entry("/insights", 0.85, "weekly"),
    ...postList.map((p) => entry(`/insights/${p.slug}`, 0.7)),
    entry("/contact", 0.9),
    entry("/privacy", 0.4, "yearly"),
    entry("/terms", 0.4, "yearly"),
  ];
}
