import Image from "next/image";
import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import { blurProps } from "@/lib/images";

export type TileMode = "device" | "screen" | "editorial";
export type TilePlate = "secondary" | "tertiary";

export interface WorkTileItem {
  href: string;
  title: string;
  description: string;
  company?: string;
  role?: string;
  year?: string;
  tileMode?: TileMode;
  tileImage?: string;
  tilePlate?: TilePlate;
  /** CSS object-position, for covers whose subject isn't centred. */
  tileFocus?: string;
}

interface WorkTileProps {
  item: WorkTileItem;
  /** First tile(s) in an above-the-fold grid — skips lazy-loading for LCP. */
  priority?: boolean;
  /**
   * Lead treatment: full column width, wider crop, title at statement scale
   * with the description promoted to a deck. One per grid — the whole point
   * is that it outranks its siblings.
   */
  lead?: boolean;
}

/**
 * Work tile for the home page and /work index.
 *
 * Three content modes:
 *   - "device"    — work shown in a browser/phone frame, padded inside a plate
 *   - "screen"    — real screen excerpt, full-bleed inside the plate
 *   - "editorial" — typographic plate, no image; the always-available fallback
 *
 * If tileImage is missing, automatically falls back to editorial mode.
 *
 * Aspect ratio is set by CSS (--tile-aspect on .work-tile-plate), not inline,
 * so the mobile single-column case can widen the crop — the covers are all
 * 1.59–1.78 landscape, and a tall crop cuts straight through the subject.
 */
export function WorkTile({ item, priority = false, lead = false }: WorkTileProps) {
  const plate = item.tilePlate ?? "secondary";
  const plateColor =
    plate === "tertiary" ? "var(--bg-tertiary)" : "var(--bg-secondary)";

  // Fallback: missing image → editorial mode
  const effectiveMode: TileMode =
    !item.tileImage && item.tileMode !== "editorial"
      ? "editorial"
      : item.tileMode ?? "editorial";

  // The lead tile spans the full column, so it needs the full width
  // at every breakpoint; grid tiles get half of it above 768px.
  const sizes = lead
    ? "(max-width: 880px) 100vw, 880px"
    : "(max-width: 768px) 100vw, 440px";

  // The cover images are decorative (alt=""): the link's heading already names
  // the project, and a matching alt made screen readers say the title twice.
  return (
    <Link
      href={item.href}
      className={`work-tile group${lead ? " work-tile-lead" : ""}`}
    >
      <div className="work-tile-plate" style={{ background: plateColor }}>
        {effectiveMode === "device" && item.tileImage && (
          <DeviceFrame
            image={item.tileImage}
            alt=""
            priority={priority}
            sizes={sizes}
          />
        )}
        {effectiveMode === "screen" && item.tileImage && (
          <ScreenCrop
            image={item.tileImage}
            alt=""
            priority={priority}
            sizes={sizes}
            focus={item.tileFocus}
          />
        )}
        {effectiveMode === "editorial" && (
          <EditorialPlate
            title={item.title}
            description={item.description}
          />
        )}
      </div>

      <div className="work-tile-caption">
        <h3 className="work-tile-title">
          {item.title}
          <RiArrowRightLine
            size={lead ? 20 : 16}
            aria-hidden="true"
            className="work-tile-arrow"
          />
        </h3>
        <p className="work-tile-desc">{item.description}</p>
      </div>
    </Link>
  );
}

/* ----- Internal subcomponents ----- */

function DeviceFrame({
  image,
  alt,
  priority,
  sizes,
}: {
  image: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <div className="work-tile-device">
      {/* Faux-browser top bar */}
      <div className="work-tile-device-chrome" aria-hidden="true">
        <span className="work-tile-device-dot" />
        <span className="work-tile-device-dot" />
        <span className="work-tile-device-dot" />
      </div>
      <div className="work-tile-device-screen">
        <Image
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          style={{ objectFit: "cover" }}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          {...blurProps(image)}
        />
      </div>
    </div>
  );
}

function ScreenCrop({
  image,
  alt,
  priority,
  sizes,
  focus,
}: {
  image: string;
  alt: string;
  priority?: boolean;
  sizes: string;
  focus?: string;
}) {
  return (
    <div className="work-tile-screen">
      <Image
        src={image}
        alt={alt}
        fill
        sizes={sizes}
        style={{ objectFit: "cover", objectPosition: focus ?? "center" }}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        {...blurProps(image)}
      />
    </div>
  );
}

function EditorialPlate({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="work-tile-editorial">
      <h4 className="work-tile-editorial-title">{title}</h4>
      <p className="work-tile-editorial-desc">{description}</p>
    </div>
  );
}
