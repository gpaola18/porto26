# Prototypes

Three ways to show an interactive prototype in a case study, from least to most work:

1. **A link or embed.** Any https address works: a Figma prototype, a deployed app, a Loom.
   `<Prototype src="https://www.figma.com/proto/..." alt="Checkout flow" />`
   Figma share links are converted to Figma's embed form for you.
2. **A prototype in this repository.** A page under `app/(proto)/prototypes/<name>/` that you (or Claude) build in code, shown in a phone frame and able to play itself. Run `/new-prototype`, or copy the `sample` folder.
3. **Frames only.** If you only have static screens, use `<Flow>` (a scroll-linked walkthrough) or `<Device>`. See [case-studies.md](case-studies.md).

## Using a prototype in a case study

```mdx
<Prototype src="/prototypes/checkout" autoplay="tour" poster="/images/checkout/poster.png"
  alt="The checkout prototype" note="A concept prototype. Content is illustrative." />
```

- `src`: a path to an in-repo prototype, or any https URL.
- `autoplay`: the name of an autoplay flow (below). Optional.
- `poster`: a screenshot. **Phones, touch screens and people who prefer reduced motion don't load the live prototype**: they see the poster and a link to open it. Always give a poster.
- `frame`: `phone` (default for in-repo) or `none` (default for other URLs). `color`: `glacier` (default), `silver`, `black`, `burgundy`.
- `height`: pixels, for a plain (`frame="none"`) embed.

Visitors on a wide screen get the live prototype in a phone, with **Autoplay / Interactive / Replay** controls and an "Open full screen" link. It only plays while it is on screen, pauses while the pointer is over it, and hands control to the visitor the moment they touch it.

## Building one

A prototype page is a normal React page wrapped in `PrototypeShell`:

```tsx
// app/(proto)/prototypes/checkout/page.tsx
import { PrototypeShell } from "@/components/proto/prototype-shell";
import { CheckoutApp } from "./checkout-app";

export default function Checkout() {
  return <PrototypeShell><CheckoutApp /></PrototypeShell>;
}
```

`PrototypeShell` draws the phone frame on desktop, goes full bleed on a real phone, and fills the iframe when embedded. Your screens render inside a scroller; keep them to the 402 by 874 screen. Prototype pages are `noindex` and have no site header or footer.

Prototypes may use a heavier toolkit than the rest of the site (for example an animation library): the code is only loaded on the prototype's own pages.

### From Figma

Export frames (or use the Figma MCP) and ask Claude: "Rebuild these frames as a prototype in `app/(proto)/prototypes/<name>`, matching the Figma, with these interactions: ...". Then check it at `/prototypes/<name>` on desktop and on your phone.

## Autoplay flows

A flow is a short script of taps and scrolls. Put them in `flows.ts` next to the prototype:

```ts
export const FLOWS: Record<string, Flow> = {
  tour: async (c) => {
    await c.wait(900);
    await c.tap({ text: "Add to cart" });   // finds a button or link by its label
    await c.scroll(400, { ms: 900 });
    await c.type("input[name=email]", "name@example.com");
    await c.scroll("start");                 // end where you began, so the loop is seamless
  },
};
```

Render `<ProtoAutoplay flows={FLOWS} />` inside a client component of the prototype (the sample shows where). Reference it from MDX with `autoplay="tour"`. Targets can be a CSS selector, or `{ text: "Label", exact: true }`.

## Three rules (almost every prototype bug breaks one)

1. **Use the viewport tokens**, never raw `dvh` or `env()`: `var(--app-h)`, `var(--safe-top)`, `var(--safe-bottom)`. On a phone they are the real values; in the desktop frame they are the frame's (874px, 62px, 34px). `env(safe-area-inset-bottom, 16px)` looks safe and isn't: the fallback only applies when `env()` is unsupported, never when it is zero.
2. **Anything anchored off an element's rect goes through `toScreenLocal()`** (`lib/proto/geometry.ts`). The screen can be scaled, and `getBoundingClientRect()` reports scaled pixels while an absolutely positioned child uses unscaled ones.
3. **Portal sheets, toasts and popovers into `#proto-overlay-root`**, not `document.body`, or on desktop they hang off the edge of the phone.

Also: scale with `transform`, never CSS `zoom` (WebKit evaluates an iframe's media queries against the zoomed width).

## The message protocol

The host page and the prototype talk with `postMessage`, same origin only. If you build a prototype elsewhere and want Autoplay controls on it, speak these:

| Direction | Message | Meaning |
|---|---|---|
| prototype → host | `proto-ready { autoplay, pausable, replay, loop }` | Loaded; flags say what it supports |
| host → prototype | `proto-autoplay { value }` | Start or stop |
| host → prototype | `proto-pause { value }` | Scrolled out of view |
| prototype → host | `proto-hover { value: true }` | The pointer entered |
| host → prototype | `proto-hover { value: false }` | The pointer left (only the host can see it) |
| host → prototype | `proto-replay` / `proto-loop { value }` | Restart / whether it repeats |
| prototype → host | `proto-interactive` | The visitor touched it |
| prototype → host | `proto-ended` | Played through with looping off |

## Where this came from

The prototype harness (the phone frame, viewport rules, embed and autoplay) descends from Kiln, a starter for building prototypes inside a phone frame, which is where Bisque's pottery naming began.
