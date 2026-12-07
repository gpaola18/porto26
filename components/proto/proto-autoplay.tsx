"use client";

import { useEffect, useRef } from "react";
import { createRunner, Aborted, type Flow } from "@/lib/proto/autoplay";
import { getScreen } from "@/lib/proto/geometry";

/**
 * Put one of these in a prototype page. It does nothing unless the URL has
 * `?autoplay=<flow>`, a flow with that name exists, and the visitor has not
 * asked for reduced motion. Then it plays the flow on a loop, and:
 *
 * - hands control back the moment the visitor touches the prototype
 *   (`proto-interactive`), staying quiet until the host says `proto-autoplay`;
 * - holds still while the pointer is over it (`proto-hover`) or the host says
 *   `proto-pause` (scrolled out of view);
 * - restarts on `proto-replay`.
 *
 * Messages go to the parent window and only the parent's are read. Names are
 * the `proto-*` set documented in docs/prototypes.md.
 */
export function ProtoAutoplay({ flows }: { flows: Record<string, Flow> }) {
  const stateRef = useRef({ paused: false, loop: true });

  useEffect(() => {
    const name = new URLSearchParams(location.search).get("autoplay");
    const flow = name ? flows[name] : undefined;
    const framed = window.parent !== window;
    const tell = (msg: Record<string, unknown>) => {
      if (framed) window.parent.postMessage(msg, location.origin);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!flow || reduced) {
      tell({ type: "proto-ready", autoplay: false });
      return;
    }

    const screen = getScreen();
    const cursor = document.createElement("div");
    cursor.className = "proto-cursor";
    cursor.setAttribute("aria-hidden", "true");
    (screen ?? document.body).appendChild(cursor);

    const state = stateRef.current;
    let controller: AbortController | null = null;
    let active = false;
    let generation = 0;

    const run = async () => {
      if (active) return;
      active = true;
      const mine = ++generation;
      controller = new AbortController();
      const ctx = createRunner({ cursor, signal: controller.signal, isPaused: () => state.paused });
      try {
        do {
          await flow(ctx);
          await ctx.wait(1200);
        } while (state.loop && mine === generation);
        if (mine === generation) tell({ type: "proto-ended" });
      } catch (e) {
        if (!(e instanceof Aborted)) console.warn("[autoplay]", e);
      } finally {
        if (mine === generation) active = false;
        delete cursor.dataset.visible;
      }
    };

    const stop = () => {
      generation++;
      controller?.abort();
      active = false;
      delete cursor.dataset.visible;
    };

    const onUser = () => {
      if (!active) return;
      stop();
      tell({ type: "proto-interactive" });
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== window.parent || e.origin !== location.origin) return;
      const d = e.data as { type?: string; value?: boolean } | null;
      switch (d?.type) {
        case "proto-autoplay":
          if (d.value) void run();
          else stop();
          break;
        case "proto-pause":
          state.paused = Boolean(d.value);
          break;
        case "proto-hover":
          state.paused = Boolean(d.value);
          break;
        case "proto-loop":
          state.loop = d.value !== false;
          break;
        case "proto-replay":
          stop();
          getScreen()?.querySelector<HTMLElement>("[data-proto-scroll]")?.scrollTo({ top: 0 });
          void run();
          break;
      }
    };

    const onEnter = () => {
      if (!active) return;
      state.paused = true;
      tell({ type: "proto-hover", value: true });
    };
    const onLeave = () => {
      if (!framed) state.paused = false; // framed: only the host can see the pointer leave
    };

    window.addEventListener("message", onMessage);
    // Real input. Synthetic clicks from the flow never fire pointerdown or wheel.
    window.addEventListener("pointerdown", onUser, { capture: true });
    window.addEventListener("wheel", onUser, { passive: true });
    window.addEventListener("touchstart", onUser, { passive: true });
    if (matchMedia("(hover: hover)").matches) {
      document.documentElement.addEventListener("mouseenter", onEnter);
      document.documentElement.addEventListener("mouseleave", onLeave);
    }

    tell({ type: "proto-ready", autoplay: true, pausable: true, replay: true, loop: true });
    // Standalone (not in a host page): play straight away.
    if (!framed) void run();

    return () => {
      stop();
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pointerdown", onUser, { capture: true });
      window.removeEventListener("wheel", onUser);
      window.removeEventListener("touchstart", onUser);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cursor.remove();
    };
  }, [flows]);

  return null;
}
