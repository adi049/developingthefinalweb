/**
 * Repository layer — the seam between UI and data access (brief §17).
 *
 * Phase 1 implementations read from the typed local datasets in `src/data/`.
 * Phase 2 replaces each `Local*Repository` with a Supabase-backed
 * implementation of the SAME interface; no component changes are required.
 * Public and (future) admin functionality stay architecturally separate:
 * everything here is read-only public content access.
 */
import { DEPARTMENTS, getCapability, getDepartment, listAllCapabilities } from "@/data/services";
import { PROJECTS, getProject } from "@/data/projects";
import { INDUSTRIES, getIndustry } from "@/data/industries";
import { PROCESS_STEPS, FAQS } from "@/data/process";
import { POSTS, getPost } from "@/data/posts";
import { TEAM } from "@/data/team";
import type {
  BlogPost,
  Department,
  FaqItem,
  Industry,
  ProcessStep,
  Project,
  ProjectCategory,
  TeamMember,
} from "@/lib/types";

export interface DepartmentRepository {
  list(): Promise<Department[]>;
  getBySlug(slug: string): Promise<Department | undefined>;
  getCapability(
    departmentSlug: string,
    capabilitySlug: string,
  ): Promise<{ department: Department; capability: Department["capabilities"][number] } | undefined>;
  listAllCapabilities(): Promise<ReturnType<typeof listAllCapabilities>>;
}

export interface ProjectRepository {
  list(category?: ProjectCategory | "all", query?: string): Promise<Project[]>;
  getBySlug(slug: string): Promise<Project | undefined>;
  featured(): Promise<Project[]>;
}

export interface IndustryRepository {
  list(): Promise<Industry[]>;
  getBySlug(slug: string): Promise<Industry | undefined>;
}

export interface PostRepository {
  list(category?: string, query?: string): Promise<BlogPost[]>;
  getBySlug(slug: string): Promise<BlogPost | undefined>;
  related(post: BlogPost, limit?: number): Promise<BlogPost[]>;
  featured(): Promise<BlogPost | undefined>;
}

export interface StaticContentRepository {
  processSteps(): Promise<ProcessStep[]>;
  faqs(): Promise<FaqItem[]>;
  team(): Promise<TeamMember[]>;
}

/* ---------------- Phase 1: local implementations ---------------- */

const localDepartments: DepartmentRepository = {
  list: async () => DEPARTMENTS,
  getBySlug: async (slug) => getDepartment(slug),
  getCapability: async (d, c) => getCapability(d, c),
  listAllCapabilities: async () => listAllCapabilities(),
};

const localProjects: ProjectRepository = {
  list: async (category = "all", query = "") => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const inCategory = category === "all" || p.category === category;
      const inQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  },
  getBySlug: async (slug) => getProject(slug),
  featured: async () => PROJECTS.filter((p) => p.featured),
};

const localIndustries: IndustryRepository = {
  list: async () => INDUSTRIES,
  getBySlug: async (slug) => getIndustry(slug),
};

const localPosts: PostRepository = {
  list: async (category = "All", query = "") => {
    const q = query.trim().toLowerCase();
    return POSTS.filter((p) => {
      const inCategory = category === "All" || p.category === category;
      const inQuery =
        !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  },
  getBySlug: async (slug) => getPost(slug),
  related: async (post, limit = 3) => {
    const sameCategory = POSTS.filter((p) => p.slug !== post.slug && p.category === post.category);
    const rest = POSTS.filter((p) => p.slug !== post.slug && p.category !== post.category);
    return [...sameCategory, ...rest].slice(0, limit);
  },
  featured: async () => POSTS.find((p) => p.featured) ?? POSTS[0],
};

const localStatic: StaticContentRepository = {
  processSteps: async () => PROCESS_STEPS,
  faqs: async () => FAQS,
  team: async () => TEAM,
};

/** Swap these bindings for Supabase implementations in Phase 2. */
export const departments: DepartmentRepository = localDepartments;
export const projects: ProjectRepository = localProjects;
export const industries: IndustryRepository = localIndustries;
export const posts: PostRepository = localPosts;
export const staticContent: StaticContentRepository = localStatic;
