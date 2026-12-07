---
version: alpha
name: Bisque default
description: >-
  A plain, neutral portfolio look: flat white and near-black surfaces, one quiet
  blue accent, and a single sans family. Replace every value below with your
  own, or run /glaze and let Claude interview you and fill it in.

# ---- Colors -------------------------------------------------------------
# Light and dark each need the same roles. `npm run design` checks every text
# role against every surface it can sit on (WCAG AA) and tells you what to fix.
colors:
  light:
    surface: "#ffffff"          # page
    surface-raised: "#f6f6f5"   # cards, nav pill
    surface-overlay: "#ececea"  # pressed and selected fills
    ink: "#141414"              # primary text
    ink-muted: "#555555"        # secondary text
    ink-faint: "#6b6b6b"        # dates, meta (still must pass 4.5:1)
    accent: "#2f5fd0"           # fills, focus rings, graphics (needs 3:1)
    accent-text: "#2554c2"      # accent used as small text (needs 4.5:1)
    accent-text-hover: "#1c46a8"
    on-accent: "#ffffff"        # label on an accent fill
  dark:
    surface: "#0a0a0a"
    surface-raised: "#141414"
    surface-overlay: "#1c1c1c"
    ink: "#ececec"
    ink-muted: "#b3b3b3"
    ink-faint: "#8f8f8f"
    accent: "#6f9bff"
    accent-text: "#8aaeff"
    accent-text-hover: "#a8c3ff"
    on-accent: "#0a0a0a"

# ---- Type ---------------------------------------------------------------
# Any Google Font name. Display is for short, big, few lines (page titles, the
# hero, short section headings). Body is everything else. Labels are the small
# uppercase tracked keys (1 to 3 words). Leave `label` as "body" to reuse it.
# If a font has a width axis, set `display-width` and `label-width` (a percent).
typography:
  display:
    family: Geist
    weight: 700
    width: 100
  body:
    family: Geist
    weights: [400, 500, 600, 700]
  label:
    family: body
    weight: 600
    width: 100
    tracking: 0.09em

# ---- Shape and controls ---------------------------------------------------
rounded:
  content: 4px     # images, cards, inputs
  control: 8px     # nav links, toggles, chips, rows
buttons: pill      # pill | rect : primary and tertiary action buttons

---

# Bisque default: the look in words

Plain on purpose. Flat surfaces, a lot of white space, one accent used sparingly
(links, focus rings, the primary highlight). Cards group by tone, not by lines.
The tone of voice is calm and direct: short sentences, no hype.

Replace this prose with how *your* site should feel (three or four sentences).
Claude reads it when it writes copy and picks fonts, so be specific: what it
should feel like, what it should never look like, and a site or two you like.
