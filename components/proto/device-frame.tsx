import "./device.css";

export type DeviceColor = "glacier" | "silver" | "black" | "burgundy";

/** The bezel's 3x design size is 1319 px wide for a 402 px screen plus
 *  hardware bleed: a frame this many CSS px wide shows the screen at
 *  (width / FRAME_DESIGN_W) of its native size. */
export const FRAME_DESIGN_W = 439.67;

/**
 * An iPhone-shaped frame around whatever you put in it. Children fill the
 * screen area; give it a `width` (CSS px) or let it fill its container up to
 * 320px. Pure markup and CSS, so it works in server components.
 */
export function DeviceFrame({
  children,
  color = "glacier",
  width = 320,
  className,
}: {
  children: React.ReactNode;
  color?: DeviceColor;
  width?: number;
  className?: string;
}) {
  return (
    <div
      className={["device", className].filter(Boolean).join(" ")}
      style={{ ["--device-w" as string]: `${width}px` }}
    >
      <div className="device-screen">{children}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="device-hw" src={`/frames/iphone-${color}.svg`} alt="" aria-hidden="true" />
    </div>
  );
}
