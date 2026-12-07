# Every option you have

Where to change each thing. If you don't want to read: ask Claude, "change X" and it will know where.

## The look: `DESIGN.md` (see [design-md.md](design-md.md))
- Colors for light and dark, with automatic contrast checks
- Display, body and label fonts (any Google Font), weights, optional width and italics
- Corner roundness for content and controls
- Button shape: pill or rectangular

## Your information: `site.config.ts`
- Name, one-line role, live address, search description, location
- Home page hero (tagline and bio) and About preview (statement and paragraph)
- Footer and contact links (LinkedIn, GitHub, anything; delete what you don't want)
- Switches: **Writing** on or off, **Resume** on or off
- Contact page heading and intro

## Your story: `content/profile.ts`
- About and resume intro paragraphs, jobs (dates, role, description, which case studies to list), education, skills
- Used by the About page and the resume, so they never disagree

## Your work: `content/work/*.mdx` (see [case-studies.md](case-studies.md))
- Featured (big tiles) or earlier work (a list); order; draft; hide from the home page
- Tile look: image, device frame, or typography only; crop focus
- Blocks: images, galleries, devices, before and after, video, scroll-linked flow, live prototypes, key numbers, callouts, pull quotes

## Your writing: `content/blog/*.mdx`
- Plain posts with the same blocks. Turn the section off with `sections.posts` in `site.config.ts`. RSS is generated for you.

## Prototypes (see [prototypes.md](prototypes.md))
- Embed any URL, including Figma prototype links
- Build one in the repo with a phone frame (four colors), autoplay and Replay
- Poster fallbacks for phones, touch and reduced motion

## Contact (see [contact-form.md](contact-form.md))
- GitHub-issue delivery (recommended: it works for most people), Turnstile, honeypot, optional rate limit
- Falls back to a friendly note until set up

## Resume
- Turn on `sections.resume`, then `npm run resume:pdf` writes `public/files/resume.pdf` (needs the Playwright browser: `npx playwright install chromium` once). Regenerate after changing `content/profile.ts` or the look.

## Images
- `npm run images:blur` after adding images (soft fade-in). Sample placeholders live in `public/images/samples/`; delete them when you're done.
- Share cards (link previews) are generated from your name and each page's title, in your fonts and colors.

## Under the hood (you rarely touch these)
- Light and dark mode: follows the visitor's system until they pick; no flash on load
- Page entrance and scroll reveals: respect "reduce motion"
- SEO: titles, descriptions, structured data, sitemap, robots, `llms.txt`
- Checks: `npm run check:contrast`, `npm run audit:type`, `/check`

## Getting Figma work in
- Export frames as PNG at 2x into `public/images/<project>/`, or connect the Figma MCP and ask Claude to fetch frames from a link. Exports work for everyone and are the default.

## Skills worth installing
- Design and taste skills make Claude's design work noticeably better. See [skills.md](skills.md).

## Hosting
- Vercel is assumed: [hosting/setup.md](hosting/setup.md), [hosting/walkthrough.md](hosting/walkthrough.md), or `/go-live`.
