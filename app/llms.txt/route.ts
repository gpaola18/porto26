import { getAllWork, getAllBlogPosts } from "@/lib/mdx";
import { SITE_URL } from "@/lib/seo";
import { site } from "@/site.config";

export const dynamic = "force-static";

/**
 * /llms.txt: a plain-text map of the site for language models and other
 * automated readers. Built from the same content the pages render, so it
 * can't drift from them.
 */
export function GET() {
  const work = getAllWork();
  const posts = site.sections.posts ? getAllBlogPosts() : [];

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## About",
    `- [About](${SITE_URL}/about): background and experience`,
    `- [Contact](${SITE_URL}/contact): get in touch`,
    "",
    "## Work",
    ...work.map((w) => {
      const f = w.frontmatter;
      return `- [${f.title}](${SITE_URL}/work/${w.slug}): ${f.seoDescription ?? f.description}`;
    }),
    ...(posts.length
      ? [
          "",
          "## Writing",
          ...posts.map((p) => {
            const f = p.frontmatter;
            return `- [${f.title}](${SITE_URL}/posts/${p.slug}): ${f.seoDescription ?? f.description}`;
          }),
        ]
      : []),
    "",
    "## Elsewhere",
    ...site.links.map((l) => `- [${l.label}](${l.href})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
