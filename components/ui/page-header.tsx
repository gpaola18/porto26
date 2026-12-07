"use client";

import { ScrollReveal } from "@/components/motion/scroll-reveal";

interface PageHeaderProps {
  title: string;
  /** Rendered below the title, e.g. an intro paragraph. Omit for a title-only header. */
  children?: React.ReactNode;
}

/**
 * Shared page-header section for interior pages (Work, Writing, Contact —
 * About keeps its own bespoke layout since it pairs the title with a
 * portrait photo, not a simple paragraph). Keeps title size/weight,
 * section padding, and the ScrollReveal entrance consistent across pages.
 * Home's hero is intentionally its own thing, not built on this.
 */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <section className="page-header">
      <div className="container-column">
        <ScrollReveal delay={0.05}>
          <h1 className="page-header-title">{title}</h1>
        </ScrollReveal>

        {children && <ScrollReveal delay={0.1}>{children}</ScrollReveal>}
      </div>
    </section>
  );
}
