import type { MetadataRoute } from "next";
import { getAllWork, getAllBlogPosts } from "@/lib/mdx";
import { site } from "@/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = site.url;
  const staticPages = [
    { url: u, lastModified: new Date(), priority: 1 },
    { url: `${u}/work`, lastModified: new Date(), priority: 0.9 },
    ...(site.sections.posts ? [{ url: `${u}/posts`, lastModified: new Date(), priority: 0.8 }] : []),
    { url: `${u}/about`, lastModified: new Date(), priority: 0.7 },
    { url: `${u}/contact`, lastModified: new Date(), priority: 0.6 },
  ];
  const workPages = getAllWork().map((item) => ({
    url: `${u}/work/${item.slug}`,
    lastModified: new Date(item.frontmatter.date),
    priority: 0.8 as const,
  }));
  const blogPages = site.sections.posts
    ? getAllBlogPosts().map((item) => ({
        url: `${u}/posts/${item.slug}`,
        lastModified: new Date(item.frontmatter.pubDate),
        priority: 0.7 as const,
      }))
    : [];
  return [...staticPages, ...workPages, ...blogPages];
}
