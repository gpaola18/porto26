# Bisque: instructions for Claude

This is a portfolio starter for **designers who are not engineers**. The person you are working with writes in plain language and cares how it looks and reads; they do not read React or CSS. Explain in plain words, show results (open the page, take a screenshot), and make changes yourself rather than telling them to. Keep answers short and warm. When a choice is theirs, give two or three options with your recommendation.

## Where things live

- **`DESIGN.md`**: the look. Settings block (colors, fonts, radius, buttons) plus prose on the feel. `npm run design` turns it into `app/tokens.css` and `lib/fonts.ts` (both generated: never edit them, never commit hand edits). Runs automatically before `dev` and `build`.
- **`site.config.ts`**: name, role, links, hero text, section switches.
- **`content/profile.ts`**: about and resume data. **`content/work/*.mdx`**: case studies. **`content/blog/*.mdx`**: posts. Schemas are in `docs/case-studies.md`.
- **`app/(site)/`**: pages. **`app/(proto)/prototypes/`**: prototypes (frameless, `noindex`). **`components/mdx/blocks.tsx`**: case-study blocks. **`components/proto/`**, **`lib/proto/`**: the prototype harness (self-contained).
- **`app/globals.css`**: structure and layout only. Colors, radii, fonts all read tokens: **no raw hex colors, font names or fixed radii in CSS or components**.
- `docs/options.md` lists every option. Read it before answering "can I...".

## Rules that keep it good

**Contrast.** Text passes WCAG AA in both modes: 4.5:1, or 3:1 for large text (24px, or 18.66px bold). The bright `accent` is never small text: use `accent-text`. After any color change run `npm run check:contrast`. Measure rendered pages with `npm run audit:type`; don't trust token names or eyeball it.

**Type.** Two roles. *Display* face: short, big, few: page titles, the name, short section headings, statements of 8 words or fewer. *Body* face: everything else, including article subheads, tile and row titles, pullquotes, buttons. *Labels*: 1 to 3 words, uppercase, tracked (`font-family: var(--font-label); font-stretch: var(--label-stretch); font-weight: var(--label-weight); letter-spacing: var(--label-tracking); text-transform: uppercase`). **Nothing renders under 13px** (code excepted); dates and meta are at least 14px. A new display element gets added to `DISPLAY_ALLOWLIST` in `scripts/audit-type.mjs`. Never add a third font. Pick size steps from the `--text-*` scale in `globals.css`; set `line-height` explicitly when you set a size in plain CSS.

**Wrapping.** `text-wrap: balance` on headline-like text (headings, statements, pullquotes), `pretty` on prose. Size measure caps in px or rem, not `ch`, on large type.

**Shape.** Two radius tiers (content: images, cards, inputs; control: nav links, toggle, chips). Action buttons use `--radius-button`. Primary action = solid ink button; secondary = hairline outline. Only those two tiers.

**Arrows.** Only on links that leave the site (up-right arrow) and the previous/next pager. No decorative arrows on buttons. Button labels start with a verb.

**Motion.** Page entrance and scroll reveals are CSS plus `public/reveal.js`; no animation library on site pages (prototype pages may). Hover transitions 150ms at most; press is `scale(0.97)`. Everything respects `prefers-reduced-motion`. Never put a live CSS `filter` on a fixed full-viewport layer (it costs frames on iOS Safari when the mode switches); bake effects into an image instead.

**Prototypes.** Three rules, in full in `docs/prototypes.md`: viewport tokens (`--app-h`, `--safe-*`) not raw `dvh`/`env()`; rects through `toScreenLocal()`; portal overlays into `#proto-overlay-root`. Scale with `transform`, never CSS `zoom`. Check embeds in WebKit as well as Chromium.

**Content.** Never invent facts, numbers, quotes, employers or dates. Ask. Use curly quotes and apostrophes in visible text. Write plainly: no "X, the real Y, not just Z" constructions, few em dashes. Every image gets real alt text (decorative: empty alt). Meta descriptions 120 to 160 characters.

**Privacy.** No personal email or phone in page source; the contact page uses the form and links. Tokens, keys and passwords never go in files that are committed or in the chat: they go into Vercel's settings page. `.env.local` stays out of Git.

## Habits

- Add each new image under `public/images/`, then run `npm run images:blur`.
- `next dev` can serve stale CSS after big edits or git operations: stop it, `rm -rf .next`, restart. Stop the dev server before `npm run build`.
- `next dev` writes an `AGENTS.md`; it is git-ignored. Don't commit it.
- Before saying a change is done: `npm run build`, `npm run check:contrast`, and for visual changes look at the page in light and dark at desktop and phone width.
- Commit when the person says so. Never push secrets.

## Commands (`.claude/commands/`)

`/setup` first run · `/glaze` design the look · `/case-study` build a case study · `/new-prototype` · `/contact-setup` · `/enable-resume` · `/check` · `/go-live`
