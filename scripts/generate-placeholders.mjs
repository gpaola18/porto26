// Draws the neutral "Replace me" sample images in public/images/samples/ with
// sharp, so the starter ships no one's real work. Run once (the output is
// committed); re-run only if you want to regenerate them. Your own images go
// anywhere under public/images/ and are referenced by path in MDX frontmatter.
//
//   npm run images:placeholders && npm run images:blur

import sharp from "sharp";
import { mkdirSync } from "node:fs";

const out = "public/images/samples";
mkdirSync(out, { recursive: true });

const BG = "#e8e8e6";
const CARD = "#f6f6f5";
const INK = "#8a8a88";

const label = (w, h, text, size) =>
  `<text x="${w / 2}" y="${h / 2}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="600" fill="${INK}" text-anchor="middle" dominant-baseline="middle">${text}</text>`;

const landscape = (w, h, text, shade = BG) => {
  const pad = w * 0.06;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${shade}"/>
  <rect x="${pad}" y="${pad}" width="${w * 0.4}" height="${h * 0.5}" rx="10" fill="${CARD}"/>
  <rect x="${w * 0.52}" y="${pad}" width="${w * 0.42}" height="${h * 0.22}" rx="10" fill="${CARD}"/>
  <rect x="${w * 0.52}" y="${pad + h * 0.26}" width="${w * 0.42}" height="${h * 0.24}" rx="10" fill="${CARD}"/>
  <rect x="${pad}" y="${h * 0.62}" width="${w - pad * 2}" height="${h * 0.3}" rx="10" fill="${CARD}"/>
  ${label(w, h, text, Math.round(w / 28))}
</svg>`;
};

const phone = (n, shade = BG) => {
  const w = 804, h = 1748;
  const rows = [0, 1, 2, 3, 4].map((i) => `<rect x="60" y="${420 + i * 220}" width="684" height="170" rx="22" fill="${CARD}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${shade}"/>
  <rect x="60" y="190" width="420" height="64" rx="16" fill="${CARD}"/>
  <rect x="60" y="280" width="300" height="36" rx="12" fill="${CARD}"/>
  ${rows}
  <text x="${w / 2}" y="${h - 160}" font-family="Helvetica, Arial, sans-serif" font-size="46" font-weight="600" fill="${INK}" text-anchor="middle">Replace me · screen ${n}</text>
</svg>`;
};

const jobs = [
  ["cover.png", landscape(1600, 900, "Replace me · cover 16:9")],
  ["frame-wide.png", landscape(1600, 1000, "Replace me · wide frame")],
  ["frame-a.png", landscape(900, 900, "Replace me · frame A")],
  ["frame-b.png", landscape(900, 900, "Replace me · frame B", "#dededc")],
  ["frame-c.png", landscape(900, 900, "Replace me · frame C", "#e3e3e1")],
  ["before.png", landscape(1600, 1000, "Replace me · before", "#dcdcda")],
  ["after.png", landscape(1600, 1000, "Replace me · after", "#ececea")],
  ["screen-1.png", phone(1)],
  ["screen-2.png", phone(2, "#dededc")],
  ["screen-3.png", phone(3, "#e3e3e1")],
  ["post-hero.png", landscape(1600, 900, "Replace me · post image", "#e3e3e1")],
];

for (const [name, svg] of jobs) {
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${out}/${name}`);
  console.log("wrote", `${out}/${name}`);
}
