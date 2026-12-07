"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { DeviceFrame, type DeviceColor } from "@/components/proto/device-frame";
import { blurProps } from "@/lib/images";

export interface FlowStepData {
  src: string;
  alt: string;
  caption: string;
}

/**
 * Wide screens with motion allowed: the phone sticks in the left column and
 * crossfades to each step's screen as its caption crosses the middle of the
 * viewport. Narrow screens and reduced motion: a plain sequence. Both layouts
 * are in the HTML and CSS shows one, so screen readers only meet the visible
 * set. Styles are the `.tour` rules in app/globals.css.
 */
export function FlowView({ steps, color }: { steps: FlowStepData[]; color?: DeviceColor }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !("IntersectionObserver" in window)) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-step]"));
    // A one-pixel band across the middle of the viewport: whichever caption is
    // crossing it is the current step.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.getAttribute("data-step")));
        });
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="tour">
      <div className="tour-stage" aria-hidden="true">
        <div className="tour-phone">
          <DeviceFrame width={280} color={color}>
            {steps.map((s, i) => (
              <Image
                key={s.src}
                src={s.src}
                alt=""
                fill
                sizes="260px"
                {...blurProps(s.src)}
                className="tour-phone-shot"
                data-active={i === active ? "" : undefined}
              />
            ))}
          </DeviceFrame>
        </div>
      </div>

      <ol className="tour-steps" ref={listRef}>
        {steps.map((s, i) => (
          <li key={s.src} className="tour-step" data-step={i}>
            <figure className="tour-step-figure">
              <DeviceFrame width={240} color={color}>
                <Image src={s.src} alt={s.alt} fill sizes="240px" {...blurProps(s.src)} />
              </DeviceFrame>
              <figcaption className="tour-step-caption">{s.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}
