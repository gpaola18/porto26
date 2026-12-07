// Audits the rendered site against its own rules, in light and dark, so a bad
// size, a long line in the display face, or low-contrast text gets caught here
// instead of being spotted by eye one page at a time. Dev-only tooling
// (Playwright is a devDependency); not part of the Vercel build.
//
// Rules checked, per page, per mode, at 1280px and 375px:
//   1. SIZE FLOOR   nothing renders under 13px (code and sr-only excepted).
//   2. DATES        date-like text (a month name, a year, 05.2026) is at
//                   least 14px.
//   3. DISPLAY FACE only when your display face differs from your body face
//                   (DESIGN.md): it appears on the allowlist below only, and a
//                   non-h1 display line stays within 8 words.
//   4. CONTRAST     every text node against its nearest painted background:
//                   4.5:1, or 3:1 for large text (24px, or 18.66px and bold).
//   5. OVERFLOW     no horizontal scroll at 375px.
//
// Usage:
//   npm run dev                                   (in one terminal)
//   npm run audit:type                            (in another; defaults to :3000)
//   npm run audit:type -- --base https://your-site.com
//   npm run audit:type -- --pages /,/work,/about  only these paths
//   npm run audit:type -- --mode dark             light, dark or both (default)
//
// Pages come from the site's /sitemap.xml unless --pages is given. Exits 1 if
// anything is reported, so it can gate a change.

import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : args[i + 1];
};

// The display face is allowed on these, by class or tag. Keep in step with the
// type rules in CLAUDE.md. Add a class here only when it is a display role.
const DISPLAY_ALLOWLIST = [
  "h1",
  ".hero-name", ".hero-tagline", ".hero-byline", ".hero-headline",
  ".page-header-title", ".case-title",
  ".section-heading", ".section-label",       // short section headings
  ".work-tile-editorial-title",               // the lead tile
  ".nav-mark-name", ".nav-mark",              // wordmark and back link
  ".big-statement", ".block-stat-value", ".pullquote", // short statements
  ".resume-name", ".resume-h2",
];
const MAX_DISPLAY_WORDS = 8;
const MIN_SIZE = 13;
const MIN_DATE_SIZE = 14;
const DATE_RE =
  /\b(19|20)\d{2}\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? +\d|\d{2}\.\d{4}/;

const base0 = flag("base");
const base = (base0 || "http://localhost:3000").replace(/\/$/, "");

async function pagesFor() {
  const given = flag("pages");
  if (given) return given.split(",").map((s) => s.trim());
  try {
    const xml = await (await fetch(`${base}/sitemap.xml`)).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    if (paths.length) return [...new Set(paths)];
  } catch {}
  throw new Error(`Could not read ${base}/sitemap.xml. Pass --pages /,/work,... or start the site first.`);
}

// Runs in the page. Returns plain objects only.
const COLLECT = ({ allow, minSize, minDate, maxWords, dateSrc, d }) => {
  const dateRe = new RegExp(dateSrc);
  // The label width is a token, so read it instead of hard-coding it here.
  const rootStyle = getComputedStyle(document.documentElement);
  const labelStretches = ["--label-stretch"].map((t) => rootStyle.getPropertyValue(t).trim());
  const found = { small: [], dates: [], display: [], long: [], contrast: [] };
  // next/font gives families internal names like "__Geist_a1b2c3": undo that.
  const plain = (f) => f.replace(/^__/, "").replace(/_[0-9a-f]{6}$/i, "").replace(/_/g, " ");

  // ----- contrast helpers -----
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const paintedBg = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a === 1) break; }
    }
    let bg = parse(getComputedStyle(document.body).backgroundColor) ?? { r: 255, g: 255, b: 255, a: 1 };
    if (bg.a < 1) bg = over(bg, { r: 255, g: 255, b: 255, a: 1 });
    for (const l of layers.reverse()) bg = over(l, bg);
    return bg;
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const text = n.textContent.trim();
    if (!text) continue;
    const el = n.parentElement;
    if (!el || el.closest("script,style,noscript,.sr-only,code,pre,kbd,svg")) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const size = parseFloat(cs.fontSize);
    const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "");
    let blk = el;
    while (blk && getComputedStyle(blk).display === "inline") blk = blk.parentElement;
    if (!blk || seen.has(blk)) continue;
    seen.add(blk);
    const label = `${blk.tagName.toLowerCase()}${blk.className ? "." + String(blk.className).split(/\s+/)[0] : ""}`;
    const blkText = blk.textContent.trim().replace(/\s+/g, " ");
    const short = blkText.slice(0, 50);
    if (size < minSize) found.small.push(`${size}px  ${label}  "${short}"`);
    if (blkText.length <= 40 && dateRe.test(blkText) && size < minDate) found.dates.push(`${size}px  ${label}  "${short}"`);
    // Contrast: text colour against the nearest painted background.
    const fg0 = parse(cs.color);
    if (fg0) {
      const bg = paintedBg(el);
      const fg = fg0.a < 1 ? over(fg0, bg) : fg0;
      const big = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
      const need = big ? 3 : 4.5;
      const r = ratio(fg, bg);
      if (r < need) found.contrast.push(`${r.toFixed(2)}:1 (needs ${need})  ${label}  "${short}"`);
    }
    // Display face only, when it differs from the body face. The label cut is exempt.
    if (d.distinct && plain(fam) === d.family && (d.family !== d.bodyFamily || parseFloat(getComputedStyle(blk).fontStretch) === d.width) && !labelStretches.includes(getComputedStyle(blk).fontStretch)) {
      const ok = allow.some((sel) => blk.matches(sel) || blk.closest(sel));
      if (!ok) found.display.push(`${size}px  ${label}  "${short}"`);
      const words = blkText.split(" ").length;
      if (blk.tagName !== "H1" && words > maxWords) found.long.push(`${words} words  ${label}  "${short}"`);
    }
  }
  return found;
};

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const pages = await pagesFor();
const report = new Map(); // message -> Set of "path @width"
let checked = 0;

const add = (kind, msg, where) => {
  const key = `${kind}: ${msg}`;
  if (!report.has(key)) report.set(key, new Set());
  report.get(key).add(where);
};

const design = JSON.parse(readFileSync("lib/design.json", "utf8"));
const D = {
  family: design.display.family,
  bodyFamily: design.body.family,
  width: design.display.width,
  distinct: design.display.family !== design.body.family || design.display.width !== design.label.width,
};
const modeFlag = flag("mode");
const modes = modeFlag === "light" || modeFlag === "dark" ? [modeFlag] : ["light", "dark"];

for (const mode of modes) for (const width of [1280, 375]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: mode });
  await context.addInitScript((m) => { try { localStorage.setItem("theme", m); } catch {} }, mode);
  const page = await context.newPage();
  for (const p of pages) {
    try {
      await page.goto(`${base}${p}`, { waitUntil: "networkidle", timeout: 30_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(200);
    } catch (e) {
      add("LOAD", `${p} (${e.message.split("\n")[0].slice(0, 60)})`, `${mode} @${width}`);
      continue;
    }
    checked++;
    const where = `${p} ${mode} @${width}`;
    const f = await page.evaluate(COLLECT, { allow: DISPLAY_ALLOWLIST, minSize: MIN_SIZE, minDate: MIN_DATE_SIZE, maxWords: MAX_DISPLAY_WORDS, dateSrc: DATE_RE.source, d: D });
    for (const m of f.small) add("UNDER 13px", m, where);
    for (const m of f.dates) add("DATE UNDER 14px", m, where);
    for (const m of f.contrast) add("LOW CONTRAST", m, where);
    for (const m of f.display) add("DISPLAY FACE OFF-ALLOWLIST", m, where);
    for (const m of f.long) add(`DISPLAY FACE OVER ${MAX_DISPLAY_WORDS} WORDS`, m, where);
    if (width === 375 && (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))) {
      add("OVERFLOW", "horizontal scroll at 375px", where);
    }
  }
  await context.close();
}
await browser.close();

console.log(`Audited ${pages.length} pages in ${modes.join(" and ")} at 1280px and 375px (${checked} loads) against ${base}`);
if (report.size === 0) {
  console.log("Clean: no size, date, contrast, display-face or overflow problems.");
} else {
  for (const [msg, where] of report) {
    const list = [...where];
    console.log(`\n${msg}\n    ${list.slice(0, 4).join(", ")}${list.length > 4 ? `, +${list.length - 4} more` : ""}`);
  }
  console.log(`\n${report.size} distinct problem(s).`);
  process.exitCode = 1;
}
