"use client";

import { SectionLabel } from "@/components/ui/section-label";
import { WorkTile, type WorkTileItem } from "@/components/ui/work-tile";
import { PageTransition } from "@/components/motion/page-transition";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { PageHeader } from "@/components/ui/page-header";

export function PostsClient({ postItems }: { postItems: WorkTileItem[] }) {
  const [lead, ...rest] = postItems;

  return (
    <PageTransition>
      <article style={{ paddingBottom: "80px" }}>
        <PageHeader title="Writing">
          <p className="page-header-lead">Notes on design, process and craft.</p>
        </PageHeader>

        <section className="section-block">
          <div className="container-column">
            <ScrollReveal>
              <SectionLabel>Posts</SectionLabel>
            </ScrollReveal>

            <div className="work-masonry" style={{ marginTop: "16px" }}>
              {/* The lead skips ScrollReveal: it is the LCP element on phones. */}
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
          </div>
        </section>
      </article>
    </PageTransition>
  );
}
