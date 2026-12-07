---
description: Turn a folder of Figma exports and notes into a case study.
argument-hint: <folder with frames and notes>
---

Create a case study from the folder given in `$ARGUMENTS` (ask for it if empty). Read `docs/case-studies.md` and `content/work/sample-case-study.mdx` first.

1. Look at everything in the folder: images (view them), notes, docs. List what you found.
2. Ask for the story, one question at a time, only for what the folder doesn't answer: the problem and who had it, their role and team, the process and key decisions, the outcome and any number they can stand behind, and what they'd do differently. **Never invent facts, numbers, quotes, names or dates.** Put a clearly marked TODO in the draft for anything missing rather than guessing.
3. Copy the images to `public/images/<slug>/` with clear names (convert to PNG or WebP; for phone screens use the screen alone at 804x1748 and `<Device>` or `<Flow>`). Write real alt text for each by looking at it.
4. Write `content/work/<slug>.mdx`: frontmatter per the docs (a seoDescription of 120 to 160 characters), then the story with the right blocks: `Figure` for hero frames, `Gallery` for options, `BeforeAfter` for redesigns, `Flow` for a sequence of screens, `Outcomes` for numbers, a pull quote for one strong line. Short paragraphs, plain words, curly quotes.
5. Run `npm run images:blur`, then `npm run dev` and screenshot the page at desktop and phone width. Fix anything that looks off. Run `/check`.
6. Tell them what's drafted, what's marked TODO, and offer to add a prototype.
