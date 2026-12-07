"use client";

import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/ui/page-header";
import { SectionLabel } from "@/components/ui/section-label";
import { WorkTile, type WorkTileItem } from "@/components/ui/work-tile";
import { WorkRow, type WorkRowItem } from "@/components/ui/work-row";

interface WorkClientProps {
  featured: WorkTileItem[];
  archive: WorkRowItem[];
}

export function WorkClient({ featured, archive }: WorkClientProps) {
  const [lead, ...rest] = featured;

  return (
    <PageTransition>
      <PageHeader title="Work">
        <p className="page-header-lead">
          Case studies and projects. Open one for the story, the process and
          the outcome.
        </p>
      </PageHeader>

      {/* Featured — lead tile, then the rest two-up */}
      <section className="section-block">
        <div className="container-column">
          <ScrollReveal>
            <SectionLabel>Featured</SectionLabel>
          </ScrollReveal>

          <div className="work-masonry" style={{ marginTop: "16px" }}>
            {/* The lead tile skips ScrollReveal: it is the LCP element on phones,
                and the reveal (opacity 0 until the runtime runs, then a 600ms
                fade) added ~700ms of render delay. The page-enter fade still
                applies. */}
            {lead && (
              <div className="work-grid-lead">
                <WorkTile item={lead} priority lead />
              </div>
            )}
            {rest.map((item, idx) => (
              <ScrollReveal
                key={item.href}
                id={item.href.split("/").pop()}
                delay={0.1 + idx * 0.08}
              >
                <WorkTile item={item} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Archive register */}
      {archive.length > 0 && (
        <section
          id="earlier-work"
          className="section-block section-block-lg"
          style={{ scrollMarginTop: "96px" }}
        >
          <div className="container-column">
            <ScrollReveal>
              <SectionLabel>Earlier work</SectionLabel>
            </ScrollReveal>

            <div className="work-register" style={{ marginTop: "16px" }}>
              {archive.map((item, idx) => (
                <ScrollReveal key={item.href} delay={idx * 0.04}>
                  <WorkRow item={item} />
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <div style={{ height: "60px" }} />
    </PageTransition>
  );
}
