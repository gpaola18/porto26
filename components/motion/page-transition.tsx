interface PageTransitionProps {
  children: React.ReactNode;
}

/**
 * Page entrance: fades the page content up 8px over 360ms on mount — every
 * initial load and every client-side route change (each page mounts a fresh
 * wrapper). Pure CSS (.page-enter in globals.css), shared with
 * a plain `main` entrance, so it plays at first paint instead of
 * waiting for hydration the way a JS-driven `initial` state would.
 */
export function PageTransition({ children }: PageTransitionProps) {
  return <div className="page-enter">{children}</div>;
}
