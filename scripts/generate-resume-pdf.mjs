// Generates public/files/resume.pdf from the live /resume
// page via headless Chromium (Playwright). Dev-only tooling — not part of
// the Vercel build, since bundling a headless browser into every deploy
// would be wasteful for a page that changes a few times a year.
//
// Usage: npm run resume:pdf
//   Reuses an already-running `npm run dev` on :3000 if found, otherwise
//   spins one up on an ephemeral port and tears it down when done.

import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const outputPath = path.join(projectRoot, "public/files/resume.pdf");

async function isServerUp(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForServer(url, { timeoutMs = 60_000, intervalMs = 500 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isServerUp(url)) return;
    await delay(intervalMs);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const reuseExisting = await isServerUp("http://localhost:3000");
  const port = reuseExisting ? 3000 : 4319;
  const baseUrl = `http://localhost:${port}`;

  let devServer = null;
  if (!reuseExisting) {
    console.log(`No dev server on :3000 — starting one on :${port}...`);
    devServer = spawn("npx", ["next", "dev", "-p", String(port)], {
      cwd: projectRoot,
      stdio: "inherit",
    });
    await waitForServer(baseUrl);
  } else {
    console.log("Reusing the dev server already running on :3000.");
  }

  // CHROMIUM_PATH: use a specific Chromium binary (e.g. a cloud container whose
  // pre-installed browser doesn't match this Playwright version).
  const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
  );
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 1024 } });
    await page.goto(`${baseUrl}/resume`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });

    await page.pdf({
      path: outputPath,
      printBackground: true,
      tagged: true, // structure tree (headings, lists) so extractors and screen readers keep reading order
      outline: true, // bookmarks from headings
      preferCSSPageSize: true, // honors the @page rule (letter, 0.6in margin) in globals.css
    });

    console.log(`Saved ${path.relative(projectRoot, outputPath)}`);
  } finally {
    await browser.close();
    if (devServer) {
      devServer.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
