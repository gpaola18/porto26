import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/seo";
import { site } from "@/site.config";
import { AboutClient } from "./about-client";
import { getAllWork } from "@/lib/mdx";
import { experience, skillGroups } from "@/content/profile";

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}: background, experience and skills.`,
  alternates: {
    canonical: "/about",
    types: { "application/rss+xml": "/rss.xml" },
  },
  openGraph: pageOpenGraph("/about"),
};

export default function AboutPage() {
  const titles = new Map(
    getAllWork().map((w) => [w.slug, w.frontmatter.title] as const)
  );
  const jobs = experience.map((job) => ({
    ...job,
    work: (job.workSlugs ?? []).flatMap((slug) => {
      const title = titles.get(slug);
      return title ? [{ href: `/work/${slug}`, title }] : [];
    }),
  }));

  return <AboutClient experience={jobs} skillGroups={skillGroups} />;
}
