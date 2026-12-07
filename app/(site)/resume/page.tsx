import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResumeClient } from "./resume-client";
import { getAllWork } from "@/lib/mdx";
import { introParagraphs, experience, skills, education } from "@/content/profile";
import { site } from "@/site.config";

export const metadata: Metadata = {
  // Absolute: this becomes the PDF's document title.
  title: { absolute: `${site.name}, Resume` },
  description: `Print-ready resume for ${site.name}.`,
  alternates: { canonical: "/resume" },
  robots: { index: false, follow: true },
};

export default function ResumePage() {
  if (!site.sections.resume) notFound();
  const bySlug = new Map(getAllWork().map((w) => [w.slug, w] as const));
  // Selected work: every case study the experience entries point at, in the
  // order the jobs list them.
  const work = [...new Set(experience.flatMap((j) => j.workSlugs ?? []))].flatMap(
    (slug) => {
      const w = bySlug.get(slug);
      return w
        ? [
            {
              href: `/work/${slug}`,
              title: w.frontmatter.title,
              company: w.frontmatter.company,
              year: w.frontmatter.year,
              description: w.frontmatter.description,
            },
          ]
        : [];
    }
  );

  return (
    <ResumeClient
      name={site.name}
      title={site.role}
      portfolioUrl={site.url.replace(/^https?:\/\//, "")}
      summary={introParagraphs[0]}
      work={work}
      experience={experience}
      skills={skills}
      education={education}
    />
  );
}
