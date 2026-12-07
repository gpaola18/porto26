import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageOpenGraph } from "@/lib/seo";
import { getAllBlogPosts } from "@/lib/mdx";
import { site } from "@/site.config";
import { PostsClient } from "./posts-client";

export const metadata: Metadata = {
  title: "Writing",
  description: `Writing by ${site.name}.`,
  alternates: {
    canonical: "/posts",
    types: { "application/rss+xml": "/rss.xml" },
  },
  openGraph: pageOpenGraph("/posts"),
};

export default function PostsPage() {
  if (!site.sections.posts) notFound();
  const postItems = getAllBlogPosts().map((p) => ({
    href: `/posts/${p.slug}`,
    title: p.frontmatter.title,
    description: p.frontmatter.excerpt ?? p.frontmatter.description,
    tileMode: p.frontmatter.heroImage ? ("screen" as const) : ("editorial" as const),
    tileImage: p.frontmatter.heroImage,
  }));
  return <PostsClient postItems={postItems} />;
}
