import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkSmartypants from "remark-smartypants";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { getAllWorkIncludingDrafts, getWorkBySlug, getAdjacentWork } from "@/lib/mdx";
import { makeMdxComponents } from "@/components/mdx/mdx-components";
import { blurProps } from "@/lib/images";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, caseStudyJsonLd, pageOpenGraph } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllWorkIncludingDrafts().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkBySlug(slug);
  if (!project) return {};
  const { title, seoDescription } = project.frontmatter;
  const description = seoDescription ?? project.frontmatter.description;
  return {
    title,
    description,
    alternates: {
      canonical: `/work/${slug}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: pageOpenGraph(`/work/${slug}`, {
      title,
      description,
      type: "article",
    }),
    twitter: { title, description, card: "summary_large_image" },
    ...(project.frontmatter.draft && {
      robots: { index: false, follow: false },
    }),
  };
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = getWorkBySlug(slug);
  if (!project) notFound();

  const { prev, next } = getAdjacentWork(slug);
  const { title, description, subtitle, role, company, year, coverImage } =
    project.frontmatter;

  const mdxComponents = makeMdxComponents();
  const seoDescription = project.frontmatter.seoDescription ?? description;
  const hasCover = Boolean(coverImage);

  return (
    <PageTransition>
      <JsonLd
        data={[
          caseStudyJsonLd({
            slug,
            title,
            description: seoDescription,
            date: project.frontmatter.date,
            company,
            role,
            tags: project.frontmatter.tags,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Work", path: "/work" },
            { name: title, path: `/work/${slug}` },
          ]),
        ]}
      />
      <article style={{ paddingBottom: "80px" }}>
        {/* Header — title, deck, then the meta strip */}
        <header className="case-header">
          <div className="container-column">
            <ScrollReveal delay={0.05}>
              <h1 className="case-title">{title}</h1>
              {subtitle && <p className="case-deck">{subtitle}</p>}
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              {/* One meta line. No keys: company, role and year explain
                  themselves from context (the register reads the same way). */}
              {(company || role || year) && (
                <p className="case-meta">
                  {[
                    company && <span key="c">{company}</span>,
                    role && (
                      <span key="r">
                        {role}
                      </span>
                    ),
                    year && <span key="y">{year}</span>,
                  ]
                    .filter(Boolean)
                    .flatMap((el, i) =>
                      i === 0
                        ? [el]
                        : [
                            <span key={`s${i}`} className="case-meta-sep" aria-hidden="true">
                              ·
                            </span>,
                            el,
                          ]
                    )}
                </p>
              )}

              {description && <p className="case-standfirst">{description}</p>}
            </ScrollReveal>
          </div>
        </header>

        {/* Cover image — the one full-bleed moment on the page. Breaking the
            column once is a large part of what separates an editorial
            layout from a blog post. */}
        {hasCover && (
          <ScrollReveal delay={0.15}>
            <div className="container-wide case-cover">
              <Image
                src={coverImage}
                alt={title}
                width={1200}
                height={675}
                priority
                sizes="(max-width: 1088px) 100vw, 1040px"
                {...blurProps(coverImage)}
              />
            </div>
          </ScrollReveal>
        )}

        {/* MDX body */}
        <ScrollReveal delay={0.1}>
          <div className="container-column">
            <div className="prose-custom">
              <MDXRemote
                source={project.content}
                components={mdxComponents}
                options={{ mdxOptions: { remarkPlugins: [remarkSmartypants] } }}
              />
            </div>
          </div>
        </ScrollReveal>

        {/* Prev / Next */}
        {(prev || next) && (
          <nav
            className="container-column"
            aria-label="Project navigation"
            style={{
              marginTop: "96px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
            }}
          >
            {prev ? (
              <Link
                href={`/work/${prev.slug}`}
                className="case-nav-link"
                style={{ textAlign: "left" }}
              >
                <span
                  className="section-label"
                  style={{
                    color: "var(--text-tertiary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <RiArrowLeftLine size={12} aria-hidden="true" /> Previous
                </span>
                <span
                  style={{
                    display: "block",
                    fontFamily: "var(--font-heading)",
                    fontSize: "var(--text-body)",
                    fontWeight: 500,
                    color: "var(--text-primary)",
                    marginTop: "4px",
                  }}
                >
                  {prev.frontmatter.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/work/${next.slug}`}
                className="case-nav-link"
                style={{ textAlign: "right" }}
              >
                <span
                  className="section-label"
                  style={{
                    color: "var(--text-tertiary)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  Next <RiArrowRightLine size={12} aria-hidden="true" />
                </span>
                <span
                  style={{
                    display: "block",
                    fontFamily: "var(--font-heading)",
                    fontSize: "var(--text-body)",
                    fontWeight: 500,
                    color: "var(--text-primary)",
                    marginTop: "4px",
                  }}
                >
                  {next.frontmatter.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </article>
    </PageTransition>
  );
}
