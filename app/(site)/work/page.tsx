import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/seo";
import { getAllWork, toTileItem } from "@/lib/mdx";
import { WorkClient } from "./work-client";
import { site } from "@/site.config";

export const metadata: Metadata = {
  title: "Work",
  description: `Case studies and projects by ${site.name}.`,
  alternates: {
    canonical: "/work",
    types: { "application/rss+xml": "/rss.xml" },
  },
  openGraph: pageOpenGraph("/work"),
};

export default function WorkPage() {
  const all = getAllWork();

  const featured = all.filter((w) => w.frontmatter.featured).map(toTileItem);

  // Reverse-chronological, not the curated `order` the featured tiles use.
  // The archive renders as a register with years in a left gutter, and a
  // ragged year column (2011, 2015, 2005…) reads as a bug rather than a
  // curatorial choice.
  const archive = all
    .filter((w) => !w.frontmatter.featured)
    .sort(
      (a, b) =>
        new Date(b.frontmatter.date).getTime() -
        new Date(a.frontmatter.date).getTime()
    )
    .map(toTileItem);

  return <WorkClient featured={featured} archive={archive} />;
}
