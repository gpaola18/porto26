import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Content hash of the committed resume PDF. The About page appends it to the
// download link so a regenerated PDF is never masked by a cached copy.
const resumePdfVersion = (() => {
  try {
    return createHash("sha1")
      .update(readFileSync("public/files/resume.pdf"))
      .digest("hex")
      .slice(0, 8);
  } catch {
    return "0";
  }
})();

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_RESUME_PDF_VERSION: resumePdfVersion },
  // @remixicon/react ships as a single large barrel module (one file,
  // hundreds of icon exports) rather than per-icon modules — this rewrites
  // imports to only pull the specific icons actually used, sitewide.
  experimental: {
    optimizePackageImports: ["@remixicon/react"],
  },
};

export default nextConfig;
