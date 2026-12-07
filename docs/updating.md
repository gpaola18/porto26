# Pulling later improvements from the starter

A repository made with **Use this template** has no shared history with the starter, so updates don't arrive by themselves. When the starter improves and you want a change, ask Claude, or do it by hand:

```bash
git remote add starter https://github.com/penston-studio/bisque-folio-starter.git   # once
git fetch starter
git log starter/main --oneline            # see what's new
git diff HEAD starter/main -- components lib scripts app/globals.css      # compare
git checkout starter/main -- path/to/file  # take one file
```

Take only files you haven't customised. Never take `DESIGN.md`, `site.config.ts`, `content/` or `public/images/`: those are yours. After pulling, run `npm run build` and `/check`.

Tip: keep your changes in `DESIGN.md`, `site.config.ts` and `content/` and avoid editing components and `globals.css`. Then updates are painless.
