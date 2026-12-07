"use client";

import { useSyncExternalStore } from "react";

const Q = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(Q);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** A muted, looping clip. With reduced motion it does not autoplay: it shows
 *  the poster with the browser's own play control instead. */
export function VideoBlock({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const reduced = useSyncExternalStore(subscribe, () => matchMedia(Q).matches, () => false);
  return (
    <video
      className="video-block"
      src={src}
      poster={poster}
      aria-label={label}
      muted
      playsInline
      loop={!reduced}
      autoPlay={!reduced}
      controls={reduced}
      preload={reduced ? "none" : "metadata"}
    />
  );
}
