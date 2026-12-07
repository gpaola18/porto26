"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { RiArrowRightUpLine, RiRestartLine } from "@remixicon/react";
import { DeviceFrame, FRAME_DESIGN_W, type DeviceColor } from "@/components/proto/device-frame";

/** Wide screen, a mouse, and no reduced-motion preference: the only visitors
 *  who get the live iframe. Everyone else (phones, touch, reduced motion,
 *  no-JS) gets the poster and a link, so nobody downloads a prototype they
 *  can't comfortably use. */
const LIVE_QUERY = "(min-width: 860px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(LIVE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useLive = () =>
  useSyncExternalStore(subscribe, () => matchMedia(LIVE_QUERY).matches, () => false);

const SCREEN = { w: 402, h: 874 };
const WIDTH = 340;

/** A Figma share link becomes Figma's embeddable form; anything else is used as given. */
export function toEmbedUrl(src: string, autoplay?: string) {
  if (src.startsWith("/")) {
    const q = new URLSearchParams({ embed: "1" });
    if (autoplay) q.set("autoplay", autoplay);
    return `${src}${src.includes("?") ? "&" : "?"}${q}`;
  }
  if (/^https:\/\/(www\.)?figma\.com\/(proto|design|file|board)\//.test(src)) {
    return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(src)}`;
  }
  return src;
}

export interface PrototypeEmbedProps {
  /** An in-repo path ("/prototypes/checkout") or any https URL. */
  src: string;
  /** Opens-in-new-tab target. Defaults to `src`. */
  href?: string;
  /** Poster for phones, touch and reduced motion. */
  poster?: string;
  alt?: string;
  /** Name of an autoplay flow, for prototypes that have them. */
  autoplay?: string;
  /** "phone" draws the phone frame (default for in-repo paths); "none" is a plain embed. */
  frame?: "phone" | "none";
  color?: DeviceColor;
  /** Height in px of a plain (frame="none") embed. */
  height?: number;
  note?: string;
}

export function PrototypeEmbedView({
  src, href, poster, alt = "", autoplay, frame, color, height = 560, note,
}: PrototypeEmbedProps) {
  const live = useLive();
  const inRepo = src.startsWith("/");
  const framed = (frame ?? (inRepo ? "phone" : "none")) === "phone";
  const url = toEmbedUrl(src, autoplay);
  const openHref = href ?? (inRepo ? src : src);
  const hasAutoplay = Boolean(autoplay) && inRepo;

  const embedRef = useRef<HTMLIFrameElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"autoplay" | "interactive">("autoplay");
  const [ready, setReady] = useState(false);
  const visible = useRef(false);

  const origin = typeof window === "undefined" ? "" : new URL(url, location.origin).origin;
  const send = useCallback(
    (msg: Record<string, unknown>) => embedRef.current?.contentWindow?.postMessage(msg, origin),
    [origin]
  );

  // Only messages from this iframe's own origin are read.
  useEffect(() => {
    if (!live || !hasAutoplay) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== embedRef.current?.contentWindow || e.origin !== origin) return;
      const type = (e.data as { type?: string } | null)?.type;
      if (type === "proto-ready") {
        setReady(true);
        if (visible.current) send({ type: "proto-autoplay", value: true });
      }
      if (type === "proto-interactive") setMode("interactive");
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [live, hasAutoplay, origin, send]);

  // Run only while on screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!live || !hasAutoplay || !el) return;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      send({ type: "proto-pause", value: !entry.isIntersecting });
      if (entry.isIntersecting && ready && mode === "autoplay") send({ type: "proto-autoplay", value: true });
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [live, hasAutoplay, ready, mode, send]);

  const body = !live ? (
    <div className="embed-fallback">
      {framed && poster ? (
        <DeviceFrame width={260} color={color}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt={alt} />
        </DeviceFrame>
      ) : !framed && poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="embed-poster" src={poster} alt={alt} />
      ) : null}
    </div>
  ) : framed ? (
    <div className="embed-stage" ref={wrapRef} onPointerLeave={() => send({ type: "proto-hover", value: false })}>
      <DeviceFrame width={WIDTH} color={color}>
        <iframe
          ref={embedRef}
          src={url}
          title={alt || "Prototype"}
          loading="lazy"
          className="embed-frame"
          style={{ width: SCREEN.w, height: SCREEN.h, transform: `scale(${WIDTH / FRAME_DESIGN_W})` }}
        />
      </DeviceFrame>
    </div>
  ) : (
    <div className="embed-plain" ref={wrapRef} style={{ height }}>
      <iframe src={url} title={alt || "Prototype"} loading="lazy" allowFullScreen />
    </div>
  );

  return (
    <div className="embed">
      {body}
      <div className="embed-foot">
        {live && hasAutoplay && ready && (
          <div className="embed-controls" role="group" aria-label="Prototype playback">
            <button
              type="button"
              className="pill-btn pill-btn-tertiary pill-btn-sm"
              aria-pressed={mode === "autoplay"}
              onClick={() => { setMode("autoplay"); send({ type: "proto-autoplay", value: true }); }}
            >
              Autoplay
            </button>
            <button
              type="button"
              className="pill-btn pill-btn-tertiary pill-btn-sm"
              aria-pressed={mode === "interactive"}
              onClick={() => { setMode("interactive"); send({ type: "proto-autoplay", value: false }); }}
            >
              Interactive
            </button>
            <button
              type="button"
              className="pill-btn pill-btn-tertiary pill-btn-sm"
              onClick={() => { setMode("autoplay"); send({ type: "proto-replay" }); }}
            >
              <RiRestartLine size={14} aria-hidden="true" /> Replay
            </button>
          </div>
        )}
        {note && <p className="embed-note">{note}</p>}
        <a
          href={openHref}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-btn pill-btn-tertiary pill-btn-out"
          aria-label="Open the prototype full screen (opens in a new tab)"
        >
          Open full screen <RiArrowRightUpLine size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
