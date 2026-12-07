---
version: alpha
name: Editorial example
description: >-
  A deliberately different look to prove the pipeline: warm paper, a serif
  display face, sharper corners and rectangular buttons. Copy it over
  DESIGN.md and run `npm run design` to try it.

colors:
  light:
    surface: "#fbf8f2"
    surface-raised: "#f2ede3"
    surface-overlay: "#e8e1d3"
    ink: "#1f1a14"
    ink-muted: "#554c40"
    ink-faint: "#6d6355"
    accent: "#b4492a"
    accent-text: "#a13f22"
    accent-text-hover: "#86331a"
    on-accent: "#ffffff"
  dark:
    surface: "#16130f"
    surface-raised: "#1f1b15"
    surface-overlay: "#2a251d"
    ink: "#f1ebdf"
    ink-muted: "#c2b8a7"
    ink-faint: "#9b9181"
    accent: "#e07a56"
    accent-text: "#ee8f6d"
    accent-text-hover: "#f5a888"
    on-accent: "#16130f"

typography:
  display:
    family: Newsreader
    weight: 600
    width: 100
  body:
    family: Inter
    weights: [400, 500, 600, 700]
  label:
    family: body
    weight: 600
    width: 100
    tracking: 0.1em

rounded:
  content: 2px
  control: 4px
buttons: rect
---

# Editorial example: the look in words

Warm and bookish. A serif for the big lines, a quiet sans for everything else,
square-ish corners, and a single terracotta accent.
