"use client";

import design from "@/lib/design.json";

import { useEffect, useState } from "react";
import { RiSunLine, RiMoonLine } from "@remixicon/react";

// Sun/moon icon toggle.
// Both icons are always rendered; CSS crossfades between them based on the
// `.dark` class on <html>, so there's no hydration mismatch and no
// mounted-state dance needed for the visuals. aria-pressed is the one thing
// that does need post-mount state — it stays unset until the effect below
// reads the real class (set by the FOUC-prevention script), so the server
// and pre-hydration client markup match and only diverge after mount.
// Synthesized click: a short decaying noise
// burst via Web Audio, not an audio asset. No-ops silently if AudioContext
// is unavailable or blocked.
function playClick() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const len = Math.floor(ctx.sampleRate * 0.018);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 10);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.016);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {
    // Ignore — AudioContext unavailable or blocked pre-interaction.
  }
}

export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    // Reading DOM state set by an external script (not derivable from props
    // or prior state), so this can't be replaced with a render-time value.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(document.documentElement.classList.contains("dark"));

    // Follow OS theme changes live (macOS auto light/dark, a phone switching
    // at sunset). An OS change outranks an earlier manual pick, so the stored
    // pick is cleared and later loads keep following the OS.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle("dark", e.matches);
      document
        .getElementById("theme-color-meta")
        ?.setAttribute("content", e.matches ? design.colors.dark : design.colors.light);
      try {
        localStorage.removeItem("theme");
      } catch {
        // Storage blocked; nothing to clear.
      }
      setIsDark(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    const next = !isDark;

    // Only DOM writes here. The view transition snapshots the document the
    // moment this callback returns, so a React state update inside it would
    // schedule a re-render that lands *after* the snapshot — and commits
    // while the wipe is compositing. aria-pressed doesn't need to be inside
    // the transition at all, so it's set outside.
    function apply() {
      // A theme flip changes color/background/border on nearly every element
      // at once; with transitions live they all fire together and the swap
      // smears instead of snapping (and fights the wipe). Suppress them for
      // the swap, force a reflow, restore next frame. The icon swap is exempt.
      const freeze = document.createElement("style");
      freeze.textContent =
        "*:not(.icon-sun):not(.icon-moon),*::before,*::after{transition:none !important}";
      document.head.appendChild(freeze);
      root.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      const meta = document.getElementById("theme-color-meta");
      meta?.setAttribute("content", next ? design.colors.dark : design.colors.light);
      void root.offsetHeight;
      requestAnimationFrame(() => freeze.remove());
    }

    setIsDark(next);
    playClick();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Organic vertical gradient wipe (see globals.css). Direction follows
    // the mode: nightfall descending into dark, sunup rising into light.
    // Falls back to an instant swap on unsupported browsers or reduced motion.
    if (document.startViewTransition && !prefersReducedMotion) {
      const directionClass = next ? "vt-to-dark" : "vt-to-light";
      root.classList.add("vt-mode", directionClass);
      const transition = document.startViewTransition(apply);
      transition.finished.finally(() => {
        root.classList.remove("vt-mode", "vt-to-dark", "vt-to-light");
      });
    } else {
      apply();
    }
  };

  return (
    <button
      className="mode-toggle"
      type="button"
      aria-label="Toggle color mode"
      aria-pressed={isDark ?? undefined}
      onClick={toggle}
    >
      <span className="icon-sun" aria-hidden="true">
        <RiSunLine size={18} />
      </span>
      <span className="icon-moon" aria-hidden="true">
        <RiMoonLine size={18} />
      </span>
    </button>
  );
}
