import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { DEPARTMENTS, listAllCapabilities } from "@/data/services";
import { PROJECTS } from "@/data/projects";
import { POSTS } from "@/data/posts";
import { INDUSTRIES } from "@/data/industries";

/** Generated sitemap — every public route, derived from the typed data layer. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({
    url: `${siteConfig.url}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    entry("/", 1, "weekly"),
    entry("/about", 0.85),
    entry("/services", 0.95, "weekly"),
    ...DEPARTMENTS.map((d) => entry(`/services/${d.slug}`, 0.9)),
    ...listAllCapabilities().map(({ department, capability }) =>
      entry(`/services/${department.slug}/${capability.slug}`, 0.75),
    ),
    entry("/work", 0.95, "weekly"),
    ...PROJECTS.map((p) => entry(`/work/${p.slug}`, 0.8)),
    entry("/industries", 0.85),
    ...INDUSTRIES.map((i) => entry(`/industries/${i.slug}`, 0.7)),
    entry("/process", 0.8),
    entry("/insights", 0.85, "weekly"),
    ...POSTS.map((p) => entry(`/insights/${p.slug}`, 0.7)),
    entry("/contact", 0.9),
    entry("/privacy", 0.4, "yearly"),
    entry("/terms", 0.4, "yearly"),
  ];
}
