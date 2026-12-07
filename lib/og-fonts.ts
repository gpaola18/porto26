/**
 * Shared Google Fonts loader for next/og ImageResponse routes. Retries on
 * failure — a bare fetch here once took down a production build with a
 * transient ETIMEDOUT against fonts.googleapis.com.
 */
async function fetchWithRetry(url: string, attempts = 3): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      lastError = new Error(`${res.status} ${res.statusText}`);
    } catch (err) {
      lastError = err;
    }
    if (i < attempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, 300 * (i + 1)));
    }
  }
  throw new Error(`Failed to fetch ${url} after ${attempts} attempts: ${lastError}`);
}

/**
 * `family` is the Google Fonts name with spaces as "+" (e.g. "DM+Sans").
 * `width` selects a point on a font's width axis when the font has one.
 * Satori only takes static instances, and Google serves one per named width,
 * so a width request snaps to the nearest named cut.
 */
export async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
  width?: number,
) {
  const axes = width === undefined ? `wght@${weight}` : `wdth,wght@${width},${weight}`;
  const url = `https://fonts.googleapis.com/css2?family=${family}:${axes}&text=${encodeURIComponent(text)}`;
  const css = await (await fetchWithRetry(url)).text();
  const match = css.match(/src: url\(([^)]+)\) format\('(?:opentype|truetype)'\)/);
  if (!match) throw new Error(`Could not load font: ${family}`);
  const res = await fetchWithRetry(match[1]);
  return res.arrayBuffer();
}
