---
description: Check the site builds and meets the contrast, type and layout rules, in plain words.
---

1. Stop any running dev server. Run `npm run lint`, `npm run check:contrast` and `npm run build`. If anything fails, fix it, don't just report it.
2. Start the production server (`npm run start`, or `npm run dev`) and run `npm run audit:type` (needs Playwright's browser: `npx playwright install chromium` once if it says it's missing). It checks every page in light and dark at desktop and phone width for text under 13px, low contrast, display-face misuse and sideways scrolling.
3. Scan the content for leftovers: pages still containing "Your Name", "Replace me", "Company name", or example.com; images without alt text; case studies with TODOs.
4. Report in plain language: what's fine, what you fixed, and what only they can decide. Don't paste raw logs.
