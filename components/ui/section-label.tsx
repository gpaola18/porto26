import type { ReactNode } from "react";

interface SectionLabelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Section heading: plain mono uppercase label, no numbering and no rule —
 * whitespace separates sections.
 *
 * Two classes, deliberately: `.section-label` is the shared mono-chip
 * treatment, also worn by year/role/company chips all over the site;
 * `.section-heading` marks *this* component specifically.
 *
 * Renders as an h2 so every template has a proper h1 > h2 outline
 * (WCAG 1.3.1 / 2.4.6). The .section-label class overrides the global
 * h1–h6 base rule's font-family/weight/color regardless of tag.
 */
export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <h2 className={`section-label section-heading ${className ?? ""}`}>
      <span className="section-heading-text">{children}</span>
    </h2>
  );
}
