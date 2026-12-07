"use client";

import { useEffect } from "react";
import { SCREEN_H } from "@/lib/proto/geometry";

const FRAME_H = 905.34;
const FRAME_W = 439.67;

/**
 * Wrap a prototype's screens in this. It draws the phone frame on desktop,
 * goes full bleed on a phone, and fills the iframe when embedded (`?embed`).
 * Children render inside a scroller (`data-proto-scroll`) that the autoplay
 * engine drives; overlays portal into `#proto-overlay-root`.
 */
export function PrototypeShell({
  children,
  color = "glacier",
}: {
  children: React.ReactNode;
  color?: "glacier" | "silver" | "black" | "burgundy";
}) {
  // Fit the standalone frame to the window with a transform.
  useEffect(() => {
    const fit = () => {
      const k = Math.min(1, (innerHeight - 24) / FRAME_H, (innerWidth - 24) / FRAME_W);
      document.documentElement.style.setProperty("--proto-scale", String(k));
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  return (
    <div className="proto-stage">
      <div className="proto-frame">
        <div className="proto-screen" data-proto-screen style={{ height: SCREEN_H }}>
          <div className="proto-status" aria-hidden="true">
            <span>9:41</span>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.7" y="5" width="3" height="6" rx="1" /><rect x="9.4" y="2.5" width="3" height="8.5" rx="1" /><rect x="14" y="0" width="3" height="11" rx="1" /></svg>
              <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="18" height="8" rx="2" fill="currentColor" /></svg>
            </span>
          </div>
          <div className="proto-scroll" data-proto-scroll>{children}</div>
          <div id="proto-overlay-root" />
          <div className="proto-home-indicator" aria-hidden="true" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="proto-hw" src={`/frames/iphone-${color}.svg`} alt="" aria-hidden="true" />
      </div>
    </div>
  );
}
