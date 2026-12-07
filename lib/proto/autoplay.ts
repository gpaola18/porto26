import { getScreen, toScreenLocal } from "./geometry";

/**
 * The autoplay engine: a scripted cursor that taps and scrolls through a
 * prototype. A flow is an async function that receives a `Ctx`:
 *
 *   export const FLOWS = {
 *     checkout: async (c) => {
 *       await c.wait(800);
 *       await c.tap({ text: "Add to cart" });
 *       await c.scroll(400);
 *     },
 *   };
 *
 * Flows should finish where they started (scroll back to the top) so the loop
 * is seamless. The host page (components/mdx/prototype-embed.tsx) drives it with
 * `proto-*` messages; see docs/prototypes.md for the protocol.
 */

export type Target = string | { text: string; exact?: boolean };
export type Flow = (c: Ctx) => Promise<void>;

export interface Ctx {
  wait(ms: number): Promise<void>;
  /** Move the cursor to the element, press it, click it. */
  tap(target: Target): Promise<void>;
  /** Scroll the screen's scroller to a y offset, or "start". */
  scroll(to: number | "start", opts?: { ms?: number }): Promise<void>;
  /** Type into an input, a character at a time. */
  type(target: Target, text: string): Promise<void>;
}

export class Aborted extends Error {}

const INTERACTIVE = 'button,a,input,textarea,[role="button"],[role="tab"],[role="switch"],[data-tap]';
const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function find(target: Target): HTMLElement | null {
  const root = getScreen() ?? document;
  if (typeof target === "string") return root.querySelector<HTMLElement>(target);
  const want = norm(target.text);
  for (const el of root.querySelectorAll<HTMLElement>(INTERACTIVE)) {
    const label = norm(el.getAttribute("aria-label") || el.textContent || "");
    if (target.exact ? label === want : label.includes(want)) return el;
  }
  return null;
}

export function createRunner(opts: { cursor: HTMLElement; signal: AbortSignal; isPaused: () => boolean }) {
  const { cursor, signal, isPaused } = opts;

  const guard = () => {
    if (signal.aborted) throw new Aborted();
  };

  // A wait that freezes while paused and carries on with the time left.
  const wait = async (ms: number) => {
    let left = ms;
    let last = performance.now();
    while (left > 0) {
      await new Promise((r) => setTimeout(r, 40));
      guard();
      const now = performance.now();
      if (!isPaused()) left -= now - last;
      last = now;
    }
  };

  const findWithin = async (target: Target) => {
    for (let i = 0; i < 100; i++) {
      guard();
      const el = find(target);
      if (el) return el;
      await wait(40);
    }
    throw new Error(`autoplay: could not find ${JSON.stringify(target)}`);
  };

  const moveCursorTo = async (x: number, y: number) => {
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    cursor.dataset.visible = "";
    await wait(620);
  };

  const scroller = () => document.querySelector<HTMLElement>("[data-proto-scroll]");

  const ctx: Ctx = {
    wait,
    async tap(target) {
      const el = await findWithin(target);
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      await wait(450);
      const r = toScreenLocal(el.getBoundingClientRect());
      await moveCursorTo(r.left + r.width / 2, r.top + r.height / 2);
      cursor.dataset.pressed = "";
      el.setAttribute("data-autoplay-pressed", "");
      await wait(140);
      el.removeAttribute("data-autoplay-pressed");
      delete cursor.dataset.pressed;
      guard();
      el.click();
      await wait(300);
    },
    async scroll(to, { ms = 900 } = {}) {
      const el = scroller();
      if (!el) return;
      const from = el.scrollTop;
      const dest = to === "start" ? 0 : to;
      let elapsed = 0;
      let last = performance.now();
      while (elapsed < ms) {
        await new Promise((r) => requestAnimationFrame(r));
        guard();
        const now = performance.now();
        if (!isPaused()) elapsed += now - last;
        last = now;
        el.scrollTop = from + (dest - from) * ease(Math.min(1, elapsed / ms));
      }
    },
    async type(target, text) {
      const el = (await findWithin(target)) as HTMLInputElement;
      await ctx.tap(target);
      for (const ch of text) {
        guard();
        const proto = Object.getPrototypeOf(el);
        const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
        setter?.call(el, el.value + ch);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        await wait(70);
      }
    },
  };
  return ctx;
}
