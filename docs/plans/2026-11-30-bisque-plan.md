# Bisque implementation plan

Spec: the Bisque design doc (kept with the author, not in this repo). Built inline, in this order; each stage ends green on `npm run build`.

1. Scaffold: copy plumbing from the portfolio, scrub identity, git init.
2. Token pipeline: `DESIGN.md` -> `scripts/design.mjs` -> `app/tokens.css` + `lib/fonts.ts`; `scripts/check-contrast.mjs`.
3. App: `site.config.ts`, `content/profile.ts`, generic pages, MDX blocks, sample content, placeholders.
4. Prototype harness (own folders `lib/proto`, `components/proto`, `app/prototypes`): frame, embed, autoplay.
5. Contact form (graceful when unset) and docs.
6. Slash commands, CLAUDE.md, README.
7. Verify: build, lint, contrast, `audit:type` both modes, second DESIGN.md, scrub grep.

Review focus: contrast failure messages, missing env vars, empty content dirs, font names with spaces, reduced motion, 375px overflow.
