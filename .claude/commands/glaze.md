---
description: Design the look. Interview, write DESIGN.md, check contrast, show the result.
---

Design (or change) this site's look by editing `DESIGN.md`. Read `docs/design-md.md` first.

1. If `DESIGN.md` is still the default, interview the person in plain words. One or two questions at a time: how should it feel (three words)? Sites or brands they like? Anything it must never look like? Light, dark or both equally? Warm or cool? Playful or serious? Don't ask about hex values or font names.
2. Propose a direction with two alternatives: fonts (any Google Font; a single family is safest, a serif display over a sans body is a classic), an accent color, corner roundness, pill or rectangular buttons. Say which you recommend and why. For colors, keep ink and surface neutral unless they want warmth, and use the accent sparingly.
3. Write the values into `DESIGN.md`: both `light` and `dark` color sets, `typography`, `rounded`, `buttons`, and a short prose paragraph about the feel in their words.
4. Run `npm run design`. If contrast fails, adjust the colors yourself using the suggested values until it passes; keep the hue they chose.
5. Start `npm run dev` and look at the home page, a case study and the About page in light and dark. Show them screenshots. Ask what to change, and iterate. Don't edit `app/tokens.css` or `lib/fonts.ts`.
6. When they're happy, run `/check`.
