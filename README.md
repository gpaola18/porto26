# Bisque

A portfolio starter for designers. Plain on purpose, so you and your favorite AI agent can shape it together.

The starter is deliberately neutral: sound structure, no strong look of its own. The idea is that you bring the taste and your agent does the wiring. Describe how you want it to feel, hand over your Figma frames and notes, and let Claude, ChatGPT, Gemini or whichever agent you work with build it out. Everything it needs to work smartly is written down in the repo: `DESIGN.md` for the look, `CLAUDE.md` and the `docs/` folder for the rules, and checks that catch unreadable text and layout slips. It works best with Claude Code, where the slash commands below are built in. Other agents can read the same files and follow the same docs.

Case studies can hold your Figma frames, side-by-side comparisons, scroll-linked walkthroughs and live prototypes that play themselves. Light and dark mode, a working contact form, share cards and SEO are already done.

## Why "Bisque"?

Bisque is pottery that has been fired once and left unglazed: solid, finished enough to hold its shape, and plain on purpose. This starter ships the same way. The structure is fired in; the look is not. Your `DESIGN.md` is the glaze, and `/glaze` is the command that applies it. The prototype harness (the phone frame and the autoplay engine) descends from Kiln, a starter for building prototypes inside a phone frame, which is where the pottery names began.

## Quickstart

1. On GitHub, click **Use this template** and create your own repository.
2. Clone it, then in the folder:
   ```bash
   npm install
   claude
   ```
3. In Claude Code, run `/setup`. It asks about you, fills in `site.config.ts`, then runs `/glaze` to design your look.
4. Optional but worth it: install a few design skills ([docs/skills.md](docs/skills.md)) so Claude's design judgment is sharper.
5. Add your work: `/case-study path/to/your/folder` turns Figma exports and notes into a case study.
6. Run `/go-live`. It connects the repository to Vercel and walks you through your domain.

See your site while you work: `npm run dev`, then open http://localhost:3000.

## What you edit

| File | What it is |
|---|---|
| `DESIGN.md` | Your look: colors, fonts, corners, buttons, and a few words on the feel |
| `site.config.ts` | Your name, links, hero text, which pages are on |
| `content/profile.ts` | About page and resume: jobs, education, skills |
| `content/work/*.mdx` | Case studies |
| `content/blog/*.mdx` | Posts |
| `app/(proto)/prototypes/` | Prototypes you build in code |
| `public/images/` | Your images |

Everything else is the machinery. [docs/options.md](docs/options.md) lists every option and where it lives.

## Commands for Claude Code

`/setup` · `/glaze` · `/case-study` · `/new-prototype` · `/contact-setup` · `/enable-resume` · `/check` · `/go-live`

## Docs

- [Every option](docs/options.md)
- [Recommended design skills](docs/skills.md)
- [DESIGN.md reference](docs/design-md.md)
- [Writing case studies](docs/case-studies.md)
- [Prototypes](docs/prototypes.md)
- [The contact form](docs/contact-form.md)
- [Free hosting: the idea](docs/hosting/setup.md) and [the walkthrough](docs/hosting/walkthrough.md)
- [Pulling starter updates](docs/updating.md)

## Checks

```bash
npm run check:contrast   # every text color on every surface, light and dark (also runs on dev and build)
npm run audit:type       # with `npm run dev` running: sizes, contrast, overflow, in both modes
npm run build            # production build
```

Built with Next.js (App Router, static generation), Tailwind CSS v4 and MDX.
