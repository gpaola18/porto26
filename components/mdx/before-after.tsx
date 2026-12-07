"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { blurProps } from "@/lib/images";

/** Two versions of the same screen with a draggable divider. The slider is a
 *  real range input, so it works with the keyboard and screen readers. */
export function BeforeAfter({
  before, after, beforeAlt = "Before", afterAlt = "After", width = 1200, height = 750,
}: {
  before: string; after: string; beforeAlt?: string; afterAlt?: string; width?: number; height?: number;
}) {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <div className="ba" style={{ ["--pos" as string]: `${pos}%`, aspectRatio: `${width} / ${height}` }}>
      <Image src={after} alt={afterAlt} fill sizes="(max-width: 880px) 100vw, 880px" {...blurProps(after)} />
      <div className="ba-before">
        <Image src={before} alt={beforeAlt} fill sizes="(max-width: 880px) 100vw, 880px" {...blurProps(before)} />
      </div>
      <span className="ba-handle" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">Compare before and after</label>
      <input
        id={id}
        className="ba-range"
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
      />
    </div>
  );
}
