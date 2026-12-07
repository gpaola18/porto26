import type { CSSProperties } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Anchor target for in-page links (e.g. /work#velocity-video-builder). */
  id?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
}

/**
 * Fades its children in once they're 64px inside the viewport. The
 * trigger is public/reveal.js — a plain script
 * assets/reveal.js — which sets `data-revealed` once. The visuals are the
 * shared reveal block in globals.css.
 *
 * Deliberately not a client component. Hidden states only apply under
 * `html.js` (set by the inline <head> script, dropped after 3s if
 * reveal.js never arrives), so the server HTML is visible by default and
 * nothing waits on hydration. `data-revealed` is set outside React, so
 * suppressHydrationWarning covers the case where reveal.js gets there
 * first.
 */
export function ScrollReveal({
  children,
  className,
  id,
  delay = 0,
  direction = "up",
  distance = 24,
}: ScrollRevealProps) {
  const [x, y] = {
    up: [0, distance],
    down: [0, -distance],
    left: [distance, 0],
    right: [-distance, 0],
    none: [0, 0],
  }[direction];

  const style = {
    ...(delay ? { "--reveal-delay": `${delay}s` } : {}),
    ...(x ? { "--reveal-x": `${x}px` } : {}),
    ...(y !== 24 ? { "--reveal-y": `${y}px` } : {}),
  } as CSSProperties;

  return (
    <div
      id={id}
      className={className}
      data-reveal=""
      style={style}
      suppressHydrationWarning
    >
      {children}
    </div>
  );
}
