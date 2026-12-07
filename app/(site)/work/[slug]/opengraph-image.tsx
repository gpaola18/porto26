import { getAllWorkIncludingDrafts, getWorkBySlug } from "@/lib/mdx";
import { renderOgCard, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return getAllWorkIncludingDrafts().map((item) => ({ slug: item.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = getWorkBySlug(slug)?.frontmatter;
  const eyebrow = [f?.company, f?.role].filter(Boolean).join(" · ") || "Selected work";
  return renderOgCard({ title: f?.title ?? "Work", eyebrow });
}
