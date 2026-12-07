import type { Metadata } from "next";
import Image from "next/image";
import { blurProps } from "@/lib/images";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkSmartypants from "remark-smartypants";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import {
  getAllBlogPosts,
  getBlogPostBySlug,
  getAdjacentBlogPost,
} from "@/lib/mdx";
import { makeMdxComponents } from "@/components/mdx/mdx-components";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { blogPostingJsonLd, breadcrumbJsonLd, pageOpenGraph } from "@/lib/seo";
import { site } from "@/site.config";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return {};

  const { title, pubDate } = post.frontmatter;
  const description = post.frontmatter.seoDescription ?? post.frontmatter.description;
  return {
    title,
    description,
    alternates: {
      canonical: `/posts/${slug}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: pageOpenGraph(`/posts/${slug}`, {
      title,
      description,
      type: "article",
      publishedTime: new Date(pubDate).toISOString(),
      authors: [site.name],
    }),
    twitter: { title, description, card: "summary_large_image" },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentBlogPost(slug);
  const mdxComponents = makeMdxComponents({ showFigCaptions: false });
  const published = new Date(post.frontmatter.pubDate);

  return (
    <PageTransition>
      <JsonLd
        data={[
          blogPostingJsonLd({
            slug,
            title: post.frontmatter.title,
            description:
              post.frontmatter.seoDescription ?? post.frontmatter.description,
            published: published.toISOString(),
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Writing", path: "/posts" },
            { name: post.frontmatter.title, path: `/posts/${slug}` },
          ]),
        ]}
      />
      {/* Width used to live on the whole <article> (Tailwind's max-w-3xl,
          768px — narrower than the 880px column everyone else uses,
          an inconsistency this page had carried since before the editorial
          pass). Now it's per-section, .container-column style, so the hero
          can break out to .container-wide the same way a case-study cover
          does — the one full-bleed moment a page is allowed. */}
      <article className="py-24">
        <ScrollReveal delay={0.05}>
          <header className="container-column mb-12">
            <p
              className="section-label"
              style={{
                color: "var(--accent-cool-text)",
                // A date, so the same 14px as the About dates and register
                // years; the 12px label size reads too small for one.
                fontSize: "var(--text-caption)",
              }}
            >
              <time dateTime={published.toISOString()}>
                {published.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              {post.frontmatter.title}
            </h1>
            {post.frontmatter.subtitle && (
              <p className="mt-2 font-sans text-lg italic text-muted">
                {post.frontmatter.subtitle}
              </p>
            )}
            <p className="mt-4 text-xl text-muted">
              {post.frontmatter.description}
            </p>
          </header>
        </ScrollReveal>

        {post.frontmatter.heroImage && (
          <ScrollReveal delay={0.1}>
            <div className="container-wide case-cover">
              <Image
                src={post.frontmatter.heroImage}
                alt={post.frontmatter.title}
                width={1200}
                height={675}
                priority
                {...blurProps(post.frontmatter.heroImage)}
              />
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal delay={0.15}>
          <div className="container-column prose-custom">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={{ mdxOptions: { remarkPlugins: [remarkSmartypants] } }}
            />
          </div>
        </ScrollReveal>

        {/* Prev / Next */}
        {(prev || next) && (
          <nav
            className="container-column"
            aria-label="Post navigation"
            style={{
              marginTop: "96px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
            }}
          >
            {prev ? (
              <Link
                href={`/posts/${prev.slug}`}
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
                href={`/posts/${next.slug}`}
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
