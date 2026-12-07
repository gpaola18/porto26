---
description: Build an interactive prototype in the repo from a description or Figma frames.
argument-hint: <name and what it should do>
---

Build a prototype under `app/(proto)/prototypes/<name>/`. Read `docs/prototypes.md` and the `sample` prototype first; follow the three rules in it exactly.

1. Ask what it is, which screens and interactions matter, and where the design comes from (Figma frames in a folder, a Figma link via the Figma MCP, or a description). View any frames.
2. Copy the `sample` folder structure: `page.tsx` wrapping `PrototypeShell`, a client component for the screens, a `flows.ts`. Match the design closely: spacing, type and color from the frames, not from the site's tokens, unless they want it to match the site. Use the viewport tokens, `toScreenLocal`, and `#proto-overlay-root` for sheets.
3. Write an autoplay flow named `tour` that shows the main path in under 25 seconds and ends where it began.
4. Check `/prototypes/<name>` in the browser at desktop width and `?embed` (402x874), and with `?autoplay=tour`. Take screenshots. Also check at phone width.
5. Take a poster screenshot of the first screen into `public/images/<name>/poster.png`.
6. Show them how to embed it: `<Prototype src="/prototypes/<name>" autoplay="tour" poster="…" alt="…" />`, and offer to add it to a case study.
