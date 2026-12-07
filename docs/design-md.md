# DESIGN.md: your look, in one file

`DESIGN.md` at the root of the project is the only place the look lives. The block of settings at the top (between the two `---` lines) is read by `npm run design`, which writes `app/tokens.css` (colors, corners, type widths) and `lib/fonts.ts` (the fonts). The prose underneath is for people and for Claude: how the site should feel.

**Never edit `app/tokens.css`, `lib/fonts.ts` or `lib/design.json`.** They are regenerated every time you run `npm run dev` or `npm run build`. Change `DESIGN.md` instead.

The easy way: run `/glaze` in Claude Code. It interviews you about the feel, proposes fonts and colors, writes `DESIGN.md`, fixes anything that fails contrast, and shows you the result.

## Colors

Every color comes in a `light` and a `dark` set with the same ten roles:

| Role | What it colors | Must pass |
|---|---|---|
| `surface` | The page | |
| `surface-raised` | Cards, the nav pill, tiles | |
| `surface-overlay` | Pressed and selected fills | |
| `ink` | Primary text | 4.5:1 on all three surfaces |
| `ink-muted` | Secondary text | 4.5:1 on all three |
| `ink-faint` | Dates and meta | 4.5:1 on all three |
| `accent` | Fills, focus rings, graphics | 3:1 on `surface` |
| `accent-text` | Accent used as small text (links) | 4.5:1 on `surface` and `surface-raised` |
| `accent-text-hover` | Link hover | 4.5:1, same |
| `on-accent` | The label on an accent fill | 4.5:1 on `accent` |

Values are six-digit hex (`"#1a1a1a"`, quoted). The script checks all of it and prints each failing pair with a suggested fix, then writes nothing, so a bad palette can't ship. Run only the check with `npm run check:contrast`.

Why `accent` and `accent-text` are separate: a bright accent usually fails as small text on white. Keep the bright one for fills and rings and give links their own, darker value.

## Type

```yaml
typography:
  display: { family: Geist, weight: 700, width: 100 }
  body:    { family: Geist, weights: [400, 500, 600, 700], italic: false }
  label:   { family: body, weight: 600, width: 100, tracking: 0.09em }
```

- Any **Google Font** name, exactly as Google spells it ("DM Sans", "Playfair Display").
- **display** is for short, big, few lines: page titles, your name, short section headings, statements of eight words or fewer. **body** is everything else. **label** is the small uppercase keys (1 to 3 words); `family: body` reuses the body face.
- Use one family to be safe. Two families (a serif display with a sans body) is the classic pairing; three is too many.
- `width` is a percent, for fonts with a width axis (most don't: leave it 100).
- `italic: true` loads the body font's italic (only if it has one; Geist doesn't).

## Shape and controls

```yaml
rounded: { content: 4px, control: 8px }
buttons: pill        # pill | rect
```

`content` rounds images, cards and inputs. `control` rounds nav links, the theme toggle, chips and rows. `buttons` rounds the primary and outline buttons: fully round, or like `control`.

## Switching to another look

`docs/examples/editorial.DESIGN.md` is a deliberately different example (warm paper, serif). Copy it over `DESIGN.md`, run `npm run design`, and look. `git checkout DESIGN.md` undoes it.

## What the prose is for

Three or four sentences: what the site should feel like, what it should never look like, and a site or two you admire. Claude reads it before choosing fonts and writing copy.
