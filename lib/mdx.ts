import fs from "fs";
import path from "path";
import matter from "gray-matter";

const contentDir = path.join(process.cwd(), "content");

export interface WorkFrontmatter {
  title: string;
  description: string;
  /** Fuller sentence (about 120-160 characters) used for <meta description>, OG
   * and JSON-LD. `description` stays the short card tagline. */
  seoDescription?: string;
  subtitle?: string;
  role?: string;
  company?: string;
  year?: string;
  date: string;
  coverImage: string;
  tags: string[];
  featured: boolean;
  order: number;
  /** Tile look: "screen" (full-bleed image, default), "device" (image in a browser frame) or "editorial" (type only). */
  tileMode?: "screen" | "device" | "editorial";
  /** Tile background behind the image: "secondary" (default) or "tertiary". */
  tilePlate?: "secondary" | "tertiary";
  /** CSS object-position for covers whose subject is not centered, e.g. "50% 30%". */
  tileFocus?: string;
  /** Keep this featured project off the home page (it still shows on /work). */
  homeHidden?: boolean;
  /** Work in progress: builds at /work/<slug> with noindex, but is left out of
   * every list (home, /work, sitemap, llms.txt, About, resume, prev/next). */
  draft?: boolean;
}

export interface BlogFrontmatter {
  title: string;
  subtitle?: string;
  description: string;
  /** Fuller sentence for <meta description>, OG and JSON-LD; falls back to `description`. */
  seoDescription?: string;
  /** Short teaser shown on the /posts index card. Falls back to `description`. */
  excerpt?: string;
  pubDate: string;
  heroImage: string;
}

export interface ContentItem<T> {
  slug: string;
  frontmatter: T;
  content: string;
}

function getContentItems<T>(subdir: string): ContentItem<T>[] {
  const dir = path.join(contentDir, subdir);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));

  return files.map((filename) => {
    const filePath = path.join(dir, filename);
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);

    return {
      slug: filename.replace(/\.mdx$/, ""),
      frontmatter: data as T,
      content,
    };
  });
}

/** Every work item, drafts included. Only the case-study route uses this. */
export function getAllWorkIncludingDrafts(): ContentItem<WorkFrontmatter>[] {
  return getContentItems<WorkFrontmatter>("work").sort(
    (a, b) => a.frontmatter.order - b.frontmatter.order
  );
}

/** Published work only: drafts never reach a list, feed or pager. */
export function getAllWork(): ContentItem<WorkFrontmatter>[] {
  return getAllWorkIncludingDrafts().filter((item) => !item.frontmatter.draft);
}

export function getWorkBySlug(
  slug: string
): ContentItem<WorkFrontmatter> | undefined {
  return getAllWorkIncludingDrafts().find((item) => item.slug === slug);
}

export function getAllBlogPosts(): ContentItem<BlogFrontmatter>[] {
  return getContentItems<BlogFrontmatter>("blog").sort(
    (a, b) =>
      new Date(b.frontmatter.pubDate).getTime() -
      new Date(a.frontmatter.pubDate).getTime()
  );
}

export function getBlogPostBySlug(
  slug: string
): ContentItem<BlogFrontmatter> | undefined {
  return getAllBlogPosts().find((item) => item.slug === slug);
}

export function getAdjacentWork(slug: string): {
  prev: ContentItem<WorkFrontmatter> | null;
  next: ContentItem<WorkFrontmatter> | null;
} {
  const all = getAllWork();
  const index = all.findIndex((item) => item.slug === slug);
  // A draft isn't in the list, so it gets no pager (index -1 would pick all[0]).
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  };
}

export function getAdjacentBlogPost(slug: string): {
  prev: ContentItem<BlogFrontmatter> | null;
  next: ContentItem<BlogFrontmatter> | null;
} {
  const all = getAllBlogPosts();
  const index = all.findIndex((item) => item.slug === slug);
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  };
}

/** The shape the work tile and register row render, from one work item. */
export function toTileItem(w: ContentItem<WorkFrontmatter>) {
  const f = w.frontmatter;
  return {
    href: `/work/${w.slug}`,
    title: f.title,
    description: f.subtitle ?? f.description,
    company: f.company,
    role: f.role,
    year: f.year,
    tileMode: f.tileMode ?? (f.coverImage ? "screen" : "editorial"),
    tileImage: f.coverImage,
    tilePlate: f.tilePlate,
    tileFocus: f.tileFocus,
  } as const;
}
