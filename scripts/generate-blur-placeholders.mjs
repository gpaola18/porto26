/**
 * Generates the blur placeholders used by next/image across the site.
 *
 * Why a script: Next generates `blurDataURL` automatically only for statically
 * imported images. Every image here arrives as a *string path* out of MDX
 * frontmatter (`coverImage`, `heroImage`) or an inline `![]()`, so Next can't
 * see them at build time and they render with no placeholder at all — the
 * image simply snaps in at full opacity when it finishes loading.
 *
 * So we precompute: downscale each image to a few pixels, encode it as a
 * base64 WebP data URI, and write the lot to lib/blur-map.json, which
 * lib/images.ts reads at build time. The JSON is committed, so the production
 * build never runs sharp and Vercel never has to.
 *
 * Dev-only tooling, same convention as scripts/generate-resume-pdf.mjs. Re-run
 * with `npm run images:blur` after adding or replacing any image.
 */
import { readdir, stat, writeFile } from "node:fs/promises";
import { join, relative, extname } from "node:path";
import sharp from "sharp";

const PUBLIC_IMAGES = new URL("../public/images/", import.meta.url).pathname;
const OUT = new URL("../lib/blur-map.json", import.meta.url).pathname;

// Big enough to carry the image's colour composition, small enough that the
// whole map stays a few hundred bytes per image and reads as a blur rather
// than a recognisable thumbnail.
const PLACEHOLDER_WIDTH = 12;

// .gif included deliberately: a couple of case studies use animated GIFs, and
// they're exactly the heaviest files on the page — the ones that most need
// something on screen while they download. sharp reads the first frame.
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"]);

async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir)) {
    const full = join(dir, entry);
    if ((await stat(full)).isDirectory()) {
      found.push(...(await walk(full)));
    } else if (EXTENSIONS.has(extname(entry).toLowerCase())) {
      found.push(full);
    }
  }
  return found;
}

const files = (await walk(PUBLIC_IMAGES)).sort();
const map = {};

for (const file of files) {
  // Key by the public URL path, which is exactly what the frontmatter holds.
  const key = "/images/" + relative(PUBLIC_IMAGES, file).split(/[\\/]/).join("/");
  try {
    const buffer = await sharp(file)
      .resize(PLACEHOLDER_WIDTH, null, { fit: "inside" })
      .webp({ quality: 40 })
      .toBuffer();
    map[key] = `data:image/webp;base64,${buffer.toString("base64")}`;
  } catch (error) {
    // An unreadable image shouldn't fail the whole run — it just means that
    // one keeps the old no-placeholder behaviour.
    console.warn(`  skipped ${key}: ${error.message}`);
  }
}

await writeFile(OUT, `${JSON.stringify(map, null, 2)}\n`);

const bytes = JSON.stringify(map).length;
console.log(
  `Wrote ${Object.keys(map).length} placeholders to lib/blur-map.json (${(bytes / 1024).toFixed(1)} kB)`
);
