/**
 * Geometry rules for prototypes. Three rules, and almost every positioning
 * bug in a framed prototype breaks one of them:
 *
 * 1. Size things with the viewport tokens, never raw `dvh` or `env()`:
 *    `var(--app-h)`, `var(--safe-top)`, `var(--safe-bottom)` (see
 *    app/prototypes/proto.css). On a phone they are the real device values; in
 *    the desktop frame they are the frame's own screen (874px, 62px, 34px).
 *    `env(safe-area-inset-bottom, 16px)` is a trap: the fallback only applies
 *    when env() is unsupported, never when it is 0 on desktop.
 *
 * 2. Anything anchored off an element's rect goes through `toScreenLocal()`.
 *    The screen can be scaled (the standalone frame fits itself to the window
 *    with a transform), and getBoundingClientRect() reports scaled pixels while
 *    an absolutely positioned child uses unscaled ones. The error is a factor,
 *    not an offset, so it grows with distance from the corner and looks fine
 *    near it.
 *
 * 3. Portal overlays (sheets, toasts, popovers) into `#proto-overlay-root`,
 *    not `document.body`, or on desktop they hang off the bezel.
 *
 * Scaling uses `transform`, never CSS `zoom`: WebKit evaluates an iframe's
 * media queries against the zoomed width.
 */

export const SCREEN_W = 402;
export const SCREEN_H = 874;

/** The screen element every prototype renders inside (see PrototypeShell). */
export function getScreen(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLElement>("[data-proto-screen]");
}

/** Effective scale of the screen: rendered width over its layout width. */
export function screenScale(screen: HTMLElement): number {
  return screen.offsetWidth ? screen.getBoundingClientRect().width / screen.offsetWidth : 1;
}

/** Converts a getBoundingClientRect() result into the local, unscaled space of
 *  an absolutely positioned child of the screen. */
export function toScreenLocal(rect: DOMRect) {
  const screen = getScreen();
  if (!screen) return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
  const origin = screen.getBoundingClientRect();
  const k = screenScale(screen);
  return {
    left: (rect.left - origin.left) / k,
    top: (rect.top - origin.top) / k,
    right: (rect.right - origin.left) / k,
    bottom: (rect.bottom - origin.top) / k,
    width: rect.width / k,
    height: rect.height / k,
  };
}
