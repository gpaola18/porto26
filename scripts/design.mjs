// Turns DESIGN.md into the files that drive the look:
//   app/tokens.css   colors, radius, type widths, print colors
//   lib/fonts.ts     next/font/google imports for the chosen families
//   lib/design.json  facts the OG images and the type audit read
//
// Also checks contrast (WCAG AA) for every text role on every surface it can
// sit on, in both modes. Nothing is written if anything fails, so a bad
// DESIGN.md can never produce a site with unreadable text.
//
//   npm run design                 write the files (fails on contrast misses)
//   npm run check:contrast         check only, write nothing
//   npm run design -- --file docs/examples/serif.DESIGN.md   try another file
//
// Dev-only tooling. Runs before dev and build (see package.json).

import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf(`--${n}`);
  return i === -1 ? null : args[i + 1];
};
const checkOnly = args.includes("--check");
const file = flag("file") ?? "DESIGN.md";

// ---------- read ----------
const raw = readFileSync(file, "utf8");
const m = raw.match(/^---\n([\s\S]*?)\n---/);
if (!m) bail(`${file} needs a block of settings between two --- lines at the top.`);
let cfg;
try {
  cfg = parse(m[1]);
} catch (e) {
  bail(`${file} has a formatting problem in its settings block:\n  ${e.message}`);
}

const ROLES = [
  "surface", "surface-raised", "surface-overlay",
  "ink", "ink-muted", "ink-faint",
  "accent", "accent-text", "accent-text-hover", "on-accent",
];
const problems = [];
for (const mode of ["light", "dark"]) {
  for (const r of ROLES) {
    const v = cfg.colors?.[mode]?.[r];
    if (typeof v !== "string" || !/^#[0-9a-fA-F]{6}$/.test(v)) {
      problems.push(`colors.${mode}.${r} must be a six-digit hex like "#1a1a1a" (got ${JSON.stringify(v)})`);
    }
  }
}
const t = cfg.typography ?? {};
if (!t.display?.family) problems.push("typography.display.family is missing");
if (!t.body?.family) problems.push("typography.body.family is missing");
if (!["pill", "rect"].includes(cfg.buttons ?? "pill")) problems.push('buttons must be "pill" or "rect"');
if (problems.length) bail("DESIGN.md needs fixing:\n  - " + problems.join("\n  - "));

// ---------- color math ----------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const blend = (fg, bg, a) => hex(rgb(fg).map((v, i) => v * a + rgb(bg)[i] * (1 - a)));
// Nudge `color` toward black or white (away from `bg`) until it clears `need`.
function suggest(color, bg, need) {
  const toward = lum(bg) > 0.5 ? [0, 0, 0] : [255, 255, 255];
  for (let a = 0.02; a <= 1; a += 0.02) {
    const c = hex(rgb(color).map((v, i) => v + (toward[i] - v) * a));
    if (ratio(c, bg) >= need) return c;
  }
  return hex(toward);
}

// ---------- contrast ----------
const failures = [];
const rows = [];
for (const mode of ["light", "dark"]) {
  const c = cfg.colors[mode];
  const surfaces = ["surface", "surface-raised", "surface-overlay"];
  const text = [
    ["ink", surfaces, 4.5], ["ink-muted", surfaces, 4.5], ["ink-faint", surfaces, 4.5],
    ["accent-text", ["surface", "surface-raised"], 4.5],
    ["accent-text-hover", ["surface", "surface-raised"], 4.5],
    ["accent", ["surface"], 3],
  ];
  for (const [role, onto, need] of text) {
    for (const s of onto) {
      const r = ratio(c[role], c[s]);
      rows.push({ mode, role, s, r, need });
      if (r < need) failures.push({ mode, role, on: s, got: r, need, fix: suggest(c[role], c[s], need) });
    }
  }
  const lab = ratio(c["on-accent"], c.accent);
  rows.push({ mode, role: "on-accent", s: "accent", r: lab, need: 4.5 });
  if (lab < 4.5) failures.push({ mode, role: "on-accent", on: "accent", got: lab, need: 4.5, fix: suggest(c["on-accent"], c.accent, 4.5) });
  const hl = blend(c.accent, c.surface, mode === "light" ? 0.3 : 0.45);
  const sel = ratio(c.ink, hl);
  rows.push({ mode, role: "ink (selected text)", s: "accent wash", r: sel, need: 4.5 });
  if (sel < 4.5) failures.push({ mode, role: "ink", on: "the selected-text wash (accent at partial strength)", got: sel, need: 4.5, fix: "use a lighter accent, or a darker ink" });
}

if (failures.length) {
  console.error(`\nContrast: ${failures.length} problem(s) in ${file}. Nothing was written.\n`);
  for (const f of failures) {
    console.error(`  ${f.mode}: ${f.role} on ${f.on} is ${f.got.toFixed(2)}:1, needs ${f.need}:1 -> try ${f.fix}`);
  }
  console.error("\nEdit those values in DESIGN.md (or run /glaze and ask Claude to), then run again.\n");
  process.exit(1);
}
if (checkOnly) {
  const min = Math.min(...rows.map((r) => r.r - r.need));
  console.log(`Contrast OK: ${rows.length} pairs checked in light and dark (tightest margin +${min.toFixed(2)}).`);
  process.exit(0);
}

// ---------- tokens.css ----------
const rounded = cfg.rounded ?? {};
const content = rounded.content ?? "4px";
const control = rounded.control ?? "8px";
const buttons = cfg.buttons ?? "pill";
const dw = t.display?.width ?? 100;
const lw = t.label?.width ?? 100;
const label = {
  family: !t.label?.family || t.label.family === "body" ? null : t.label.family,
  weight: t.label?.weight ?? 600,
  tracking: t.label?.tracking ?? "0.09em",
};
const colorVars = (c, dark) => {
  const ink = c.ink;
  const [r, g, b] = rgb(ink);
  const rule = `rgba(${r}, ${g}, ${b}, 0.08)`;
  const medium = `rgba(${r}, ${g}, ${b}, ${dark ? 0.18 : 0.2})`;
  const [ar, ag, ab] = rgb(c.accent);
  return `  --bg-primary:   ${c.surface};
  --bg-secondary: ${c["surface-raised"]};
  --bg-tertiary:  ${c["surface-overlay"]};
  --text-primary:   ${c.ink};
  --text-secondary: ${c["ink-muted"]};
  --text-tertiary:  ${c["ink-faint"]};
  --accent:       ${c.accent};
  --accent-hover: ${c["accent-text-hover"]};
  --accent-text:  ${c["accent-text"]};
  --accent-text-hover: ${c["accent-text-hover"]};
  --on-accent:    ${c["on-accent"]};
  --border-rule:   ${rule};
  --border-medium: ${medium};
  --image-outline: oklch(${dark ? 1 : 0} 0 0 / 0.1);
  --image-outline-hover: oklch(${dark ? 1 : 0} 0 0 / 0.2);
  --highlight: rgba(${ar}, ${ag}, ${ab}, ${dark ? 0.45 : 0.3});
  color-scheme: ${dark ? "dark" : "light"};`;
};
const printVars = colorVars(cfg.colors.light, false).split("\n").filter((l) => !l.includes("color-scheme")).join("\n");
const tokens = `/* GENERATED by scripts/design.mjs from DESIGN.md. Do not edit: change DESIGN.md and run \`npm run design\`. */

:root {
${colorVars(cfg.colors.light, false)}

  --radius-content: ${content};
  --radius-control: ${control};
  --radius-button: ${buttons === "pill" ? "9999px" : control};

  --display-weight: ${t.display?.weight ?? 700};
  --display-stretch: ${dw}%;
  --label-stretch: ${lw}%;
  --label-weight: ${label.weight};
  --label-tracking: ${label.tracking};
}

.dark {
${colorVars(cfg.colors.dark, true)}
}
${t.body?.italic ? "" : "\nhtml {\n  --font-italic-face: var(--font-body-face);\n}\n"}${t.display.family === t.body.family ? "\nhtml {\n  --font-display-face: var(--font-body-face);\n}\n" : ""}${label.family ? "" : "\nhtml {\n  --font-label-face: var(--font-body-face);\n}\n"}
/* Paper is always light: print pins the light values whatever the on-screen mode. */
@media print {
  html, body, .resume-print-page {
${printVars.replace(/^ {2}/gm, "    ")}
  }
}
`;

// ---------- fonts.ts ----------
const ident = (family) => family.trim().replace(/\s+/g, "_");
const weights = new Set((t.body.weights ?? [400, 500, 600, 700]).map(String));
const sameDisplay = t.display.family === t.body.family;
if (sameDisplay) weights.add(String(t.display.weight ?? 700));
const w = (set) => JSON.stringify([...set].sort());
const imports = new Set([ident(t.body.family)]);
if (!sameDisplay) imports.add(ident(t.display.family));
if (label.family) imports.add(ident(label.family));
const call = (name, family, variable, weightSet, extra = "") =>
  `export const ${name} = ${ident(family)}({\n  subsets: ["latin"],\n  variable: "${variable}",\n  display: "swap",\n  weight: ${w(weightSet)},${extra}\n});\n`;
const axes = (width) => (width && width !== 100 ? `\n  axes: ["wdth"],` : "");
let fonts = `// GENERATED by scripts/design.mjs from DESIGN.md. Do not edit: change DESIGN.md and run \`npm run design\`.
import { ${[...imports].join(", ")} } from "next/font/google";

`;
fonts += call("body", t.body.family, "--font-body-face", weights, axes(dw !== 100 || lw !== 100 ? 0 : 0));
const vars = ["body.variable"];
if (!sameDisplay) {
  fonts += call("display", t.display.family, "--font-display-face", new Set([String(t.display.weight ?? 700)]), axes(dw));
  vars.push("display.variable");
}
if (label.family) {
  fonts += call("labelFace", label.family, "--font-label-face", new Set([String(label.weight)]), axes(lw));
  vars.push("labelFace.variable");
}
if (t.body.italic) {
  const fam = ident(t.body.family);
  fonts += `export const italic = ${fam}({\n  subsets: ["latin"],\n  variable: "--font-italic-face",\n  display: "swap",\n  weight: ${w(weights)},\n  style: ["italic"],\n  preload: false,\n});\n`;
  vars.push("italic.variable");
}
fonts += `\n/** Class names for <html>: puts every font variable in scope. */\nexport const fontVariables = [${vars.join(", ")}].join(" ");\n`;

const design = {
  display: { family: t.display.family, weight: t.display.weight ?? 700, width: dw },
  body: { family: t.body.family, weights: [...weights].map(Number).sort((a, b) => a - b) },
  label: { family: label.family ?? t.body.family, weight: label.weight, width: lw },
  buttons,
  colors: { light: cfg.colors.light.surface, dark: cfg.colors.dark.surface },
  og: {
    bg: cfg.colors.dark.surface,
    ink: cfg.colors.dark.ink,
    muted: cfg.colors.dark["ink-faint"],
    accent: cfg.colors.dark["accent-text"],
  },
};

writeFileSync("app/tokens.css", tokens);
writeFileSync("lib/fonts.ts", fonts);
writeFileSync("lib/design.json", JSON.stringify(design, null, 2) + "\n");
console.log(`Design applied from ${file}: ${t.display.family}${sameDisplay ? "" : " + " + t.body.family}, ${rows.length} contrast pairs pass in light and dark.`);

function bail(msg) {
  console.error("\n" + msg + "\n");
  process.exit(1);
}
