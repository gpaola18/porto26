"use client";

import Link from "next/link";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { PageTransition } from "@/components/motion/page-transition";
import { SectionLabel } from "@/components/ui/section-label";
import { WorkTile, type WorkTileItem } from "@/components/ui/work-tile";
import { WorkRow, type WorkRowItem } from "@/components/ui/work-row";
import { site } from "@/site.config";

interface HomeClientProps {
  featured: WorkTileItem[];
  /** Where "View earlier work" goes on /work. */
  moreWorkHref: string;
  /** Latest posts for the Writing row; empty hides the section. */
  posts: WorkRowItem[];
}

export function HomeClient({ featured, moreWorkHref, posts }: HomeClientProps) {
  const [lead, ...rest] = featured;

  return (
    <PageTransition>
      {/* ───────────── Hero ───────────── */}
      <section className="hero-section">
        <div className="container-column">
          <ScrollReveal delay={0.1}>
            <h1 className="hero-name">{site.name}</h1>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p className="hero-tagline">{site.hero.tagline}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.25}>
            <p className="hero-bio">{site.hero.bio}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.3}>
            <div className="hero-ctas">
              <Link href="/work" className="pill-btn pill-btn-primary">
                View work
              </Link>
              <Link href="/contact" className="pill-btn pill-btn-tertiary">
                Get in touch
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ───────────── Selected work ───────────── */}
      <section className="section-block">
        <div className="container-column">
          <ScrollReveal>
            <SectionLabel className="section-marker">Selected work</SectionLabel>
          </ScrollReveal>

          <div className="work-masonry" style={{ marginTop: "16px" }}>
            {/* The lead tile skips ScrollReveal: it is the LCP element on
                phones, and the reveal would delay it. The page-enter fade
                still applies. */}
            {lead && (
              <div className="work-grid-lead">
                <WorkTile item={lead} priority lead />
              </div>
            )}
            {rest.map((item, idx) => (
              <ScrollReveal key={item.href} delay={0.1 + idx * 0.08}>
                <WorkTile item={item} />
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={0.1}>
            <div style={{ marginTop: "40px" }}>
              <Link href={moreWorkHref} className="pill-btn pill-btn-tertiary">
                View all work
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ───────────── Writing ───────────── */}
      {posts.length > 0 && (
        <section className="section-block">
          <div className="container-column">
            <ScrollReveal>
              <SectionLabel>Writing</SectionLabel>
            </ScrollReveal>
            <div className="work-register" style={{ marginTop: "16px" }}>
              {posts.map((item, idx) => (
                <ScrollReveal key={item.href} delay={idx * 0.05}>
                  <WorkRow item={item} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── About preview ───────────── */}
      <section className="section-block section-block-lg">
        <div className="container-column">
          <ScrollReveal>
            <SectionLabel>About</SectionLabel>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="big-statement">{site.about.statement}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.15}>
            <p className="prose-lead">{site.about.lead}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <Link href="/about" className="pill-btn pill-btn-tertiary">
              Read more about me
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <div style={{ height: "40px" }} />
    </PageTransition>
  );
}
