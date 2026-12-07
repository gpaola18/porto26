# Writing case studies

A case study is one `.mdx` file in `content/work/`. The file name becomes the address (`content/work/checkout.mdx` → `/work/checkout`). Open `content/work/sample-case-study.mdx`: it demonstrates every block below.

The fastest way: put your Figma exports and notes in a folder and run `/case-study path/to/folder` in Claude Code. It asks for the story, places the frames, and never invents facts or numbers.

## The top of the file

```yaml
---
title: Checkout redesign
subtitle: A one-line deck under the title.
description: One sentence for the project's card.
seoDescription: 120 to 160 characters for search results and link previews.
date: "2025-06-01"          # sorts the "Earlier work" list
company: Company name
role: Product design and prototyping
year: "2025"
coverImage: /images/checkout/cover.png    # 16:9 works best
tags: [Product design, Prototyping]
featured: true              # large tile on the home page and Work
order: 1                    # order of the featured tiles
# Optional:
# draft: true               # builds, but hidden from lists and search
# homeHidden: true          # featured, but not on the home page
# tileMode: screen          # screen (default) | device | editorial (type only)
# tileFocus: "50% 30%"      # where to crop a cover whose subject isn't centered
---
```

## The blocks

MDX has no code expressions here, so every value is plain text and lists are child tags.

| Block | Use it for |
|---|---|
| `![Caption](/images/x.png)` | A plain image. The text doubles as its caption. |
| `<Figure src alt size="column\|wide\|full">Caption</Figure>` | One image. `wide` breaks out of the text column, `full` runs edge to edge. |
| `<Gallery cols="2\|3"><Shot src alt>Caption</Shot>…</Gallery>` | Frames side by side. |
| `<Device src alt kind="phone\|browser" color width>Caption</Device>` | A screen in a phone or a browser window. |
| `<BeforeAfter before after beforeAlt afterAlt />` | Two versions with a draggable divider (keyboard accessible). |
| `<Video src poster label>Caption</Video>` | A muted looping clip. Reduced motion gets the poster and controls. |
| `<Flow><FlowStep src alt>Sentence</FlowStep>…</Flow>` | A scroll-linked walkthrough: the phone follows as you scroll. |
| `<Prototype src …/>` | A live prototype. See [prototypes.md](prototypes.md). |
| `<Outcomes><Stat value label />…</Outcomes>` | A row of key numbers. |
| `<Callout title>text</Callout>` | A short aside. |
| `> quote with **a highlighted phrase**` | A pull quote. |

Ordinary Markdown works too: `## headings`, lists, **bold**, links.

## Images

- Put files under `public/images/<project>/` and refer to them as `/images/<project>/name.png`.
- Export frames at 2x, as PNG or WebP. For a phone `Device` or `Flow`, export the screen alone at 804 by 1748 (no bezel): the frame is drawn for you.
- Always write real `alt` text: what someone who can't see the image needs to know.
- After adding or replacing images, run `npm run images:blur` so they fade in instead of popping. Skipping it is harmless.

## Writing tips

Lead with the problem and what you owned. Say how big the team was and what changed, with a number you can stand behind. Show the decision points, not every screen. End with what you would do differently.
