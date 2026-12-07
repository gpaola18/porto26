import { renderOgCard, ogSize } from "@/lib/og";
import { site } from "@/site.config";

export const alt = `${site.name}, ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({ title: site.name, eyebrow: site.role });
}
