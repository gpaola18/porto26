import type { Metadata } from "next";
import { getAllWork, getAllBlogPosts, toTileItem } from "@/lib/mdx";
import { HomeClient } from "./home-client";
import { pageOpenGraph } from "@/lib/seo";
import { site } from "@/site.config";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
  openGraph: pageOpenGraph("/"),
};

export default function HomePage() {
  const work = getAllWork();

  const featured = work
    .filter((w) => w.frontmatter.featured && !w.frontmatter.homeHidden)
    .slice(0, 4)
    .map(toTileItem);
  const firstHidden = work.find((w) => w.frontmatter.featured && w.frontmatter.homeHidden);

  const posts = site.sections.posts
    ? getAllBlogPosts().slice(0, 3).map((p) => ({
        href: `/posts/${p.slug}`,
        title: p.frontmatter.title,
        description: p.frontmatter.excerpt ?? p.frontmatter.description,
        meta: String(new Date(p.frontmatter.pubDate).getFullYear()),
      }))
    : [];

  return (
    <HomeClient
      featured={featured}
      posts={posts}
      moreWorkHref={firstHidden ? `/work#${firstHidden.slug}` : "/work"}
    />
  );
}
