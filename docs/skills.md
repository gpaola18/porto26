# Skills worth installing

A **skill** is a folder of instructions Claude Code loads when it's relevant. Design skills encode the judgment of experienced designers and design engineers (type, color, spacing, motion, the small details), so what Claude builds for you looks considered instead of generic. They are optional, and they pair well with `/glaze` and `/case-study`.

Install only the ones that appeal, and ask Claude to do it: "Install the X skill for me." Claude will tell you what it is about to install and ask first. Skills are instructions, not apps, but read where one comes from before you add it.

## A good starter set

| Skill | What it adds | Where it lives |
|---|---|---|
| **frontend-design** | Pushes Claude toward distinctive, polished interfaces instead of default-looking ones | Anthropic's example skills |
| **better-typography** | Font choice, variable fonts and OpenType, type scale, wrapping | `jakubkrehel/skills` |
| **better-colors** | OKLCH color, palettes, contrast, Tailwind v4 theming (useful for `DESIGN.md`) | `jakubkrehel/skills` |
| **better-layout** | Grouping, alignment, reading order, breakpoints | `jakubkrehel/skills` |
| **better-ui** | Animations, hover states, shadows, borders, icons, micro-interactions | `jakubkrehel/skills` |
| **better-accessibility** | Focus and keyboard, ARIA, forms, hit areas, reduced motion | `jakubkrehel/skills` |
| **better-writing** | Voice, button labels, microcopy (good for your case-study copy) | `jakubkrehel/skills` |
| **better-interface** | One review that coordinates all five `better-*` skills above | `jakubkrehel/skills` |
| **emil-design-eng** | Emil Kowalski's approach to UI polish and the invisible details that make software feel good | `emilkowalski/skills` |
| **design-taste-frontend** | Senior UI/UX rules with measurable thresholds that avoid common AI design habits | search for it |

If you want a particular flavor, there are also taste skills for **minimalist** and **industrial / brutalist** looks and a **high-end visual design** skill: search for those by name.

For prototypes, **DialKit** (by Josh Puckett) adds a live panel of sliders and color pickers to tune a prototype's feel while you look at it: `npm install dialkit motion`, then ask Claude to wire it into the prototype. It belongs on prototype pages only.

For the ones marked "search for it", ask Claude to find the skill's repository and show you its install instructions before installing.

## Installing

Most skills install with one command from the project folder, for example:

```bash
npx skills add jakubkrehel/skills
npx skills add emilkowalski/skills
```

That downloads files from GitHub, so Claude will ask before running it. Restart Claude Code afterwards so it sees them.

## Using them

You rarely need to mention a skill by name. Describing the work ("make the case study header feel more editorial") is enough, and Claude loads the relevant ones. When you want a review, ask: "Review the home page with the better-interface skill."

## A caution

Skills nudge, they don't overrule. The rules in `CLAUDE.md` and your `DESIGN.md` come first. If a skill suggests something that breaks them (a third font, a color that fails contrast), the checks (`npm run check:contrast`, `npm run audit:type`) will say so.
