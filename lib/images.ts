import blurMap from "./blur-map.json";

const map = blurMap as Record<string, string>;

/**
 * next/image placeholder props for an image referenced by public path.
 *
 * Images come out of MDX frontmatter as strings, so Next can't generate a
 * `blurDataURL` for them the way it does for static imports. The placeholders
 * are precomputed into blur-map.json by `npm run images:blur`.
 *
 * Spread onto an <Image>:
 *
 *   <Image src={cover} {...blurProps(cover)} … />
 *
 * Returns nothing for an unknown path, so a newly added image renders exactly
 * as it does today until the script is re-run — never a broken placeholder.
 */
export function blurProps(src: string | undefined) {
  if (!src) return {};
  const blurDataURL = map[src];
  if (!blurDataURL) return {};
  return { placeholder: "blur" as const, blurDataURL };
}
