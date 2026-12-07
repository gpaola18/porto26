---
description: Turn on the resume page and generate the PDF.
---

1. Set `sections.resume` to `true` in `site.config.ts`. Make sure `content/profile.ts` is complete and accurate (ask about gaps; never invent). The first intro paragraph becomes the resume summary.
2. Run `npm run dev` and open `/resume`. Check that it fits two pages when printed; trim wording if page one spills.
3. Generate the PDF: `npm run resume:pdf` (if the browser is missing, run `npx playwright install chromium` once, and tell them it downloads a browser). Check the page count and read the text order.
4. The About page now offers a Download link to `/files/resume.pdf`. Tell them to regenerate the PDF after changing `content/profile.ts` or the look.
