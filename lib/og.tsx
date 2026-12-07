import { ImageResponse } from "next/og";
import design from "@/lib/design.json";
import { loadGoogleFont } from "@/lib/og-fonts";
import { site } from "@/site.config";

export const ogSize = { width: 1200, height: 630 };

const gf = (family: string) => family.trim().replace(/\s+/g, "+");

/**
 * The share card used by every OG and Twitter image: a dark card in the
 * site's own colors and fonts (from DESIGN.md). Title in the display face,
 * the supporting line in the body face.
 */
export async function renderOgCard({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const { display, body, og } = design;
  const domain = site.url.replace(/^https?:\/\//, "");
  const supporting = `${eyebrow ?? ""}${domain}`;

  const [titleFont, bodyFont] = await Promise.all([
    loadGoogleFont(gf(display.family), display.weight, title, display.width !== 100 ? display.width : undefined),
    loadGoogleFont(gf(body.family), 600, supporting),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: og.bg,
          padding: "80px",
        }}
      >
        <div style={{ display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          {eyebrow && (
            <div style={{ display: "flex", fontFamily: "Body", fontSize: 28, fontWeight: 600, color: og.accent, marginBottom: "24px" }}>
              {eyebrow}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontFamily: "Display",
              fontSize: title.length > 40 ? 64 : 80,
              fontWeight: display.weight,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: og.ink,
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", width: 40, height: 2, background: og.accent, marginRight: "16px" }} />
          <div style={{ display: "flex", fontFamily: "Body", fontSize: 24, fontWeight: 600, color: og.muted }}>
            {domain}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Display", data: titleFont, weight: display.weight as 700, style: "normal" },
        { name: "Body", data: bodyFont, weight: 600, style: "normal" },
      ],
    }
  );
}
