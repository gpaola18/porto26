import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/mdx";
import { renderOgCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return getAllBlogPosts().map((item) => ({ slug: item.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  return renderOgCard({ title: post?.frontmatter.title ?? "Writing", eyebrow: "Writing" });
}
