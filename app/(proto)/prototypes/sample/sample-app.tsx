"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import "./sample.css";
import { ProtoAutoplay } from "@/components/proto/proto-autoplay";
import { FLOWS } from "./flows";

const PLANTS = [
  ["Monstera", "Bright, indirect light"],
  ["Snake plant", "Water every 2 weeks"],
  ["Pothos", "Trailing, easy"],
  ["Fiddle leaf fig", "Likes a steady spot"],
  ["Peace lily", "Droops when thirsty"],
  ["ZZ plant", "Forgiving"],
  ["Calathea", "Humidity please"],
];

export function SampleApp() {
  const [watered, setWatered] = useState<Set<string>>(new Set());
  const [sheet, setSheet] = useState(false);
  const root = typeof document !== "undefined" ? document.getElementById("proto-overlay-root") : null;

  return (
    <div className="sample">
      <ProtoAutoplay flows={FLOWS} />
      <h1>Today</h1>
      <p className="sample-sub">{PLANTS.length - watered.size} plants need water</p>
      <ul className="sample-list">
        {PLANTS.map(([name, note]) => (
          <li key={name} className="sample-row">
            <div>
              <div className="sample-name">{name}</div>
              <div className="sample-note">{note}</div>
            </div>
            <button
              className="sample-btn"
              data-done={watered.has(name) ? "" : undefined}
              onClick={() => setWatered((s) => new Set(s).add(name))}
            >
              {watered.has(name) ? "Watered" : "Water"}
            </button>
          </li>
        ))}
      </ul>
      <button className="sample-btn sample-add" onClick={() => setSheet(true)}>
        Add a plant
      </button>
      {sheet &&
        root &&
        createPortal(
          <div className="sample-sheet" role="dialog" aria-label="Add a plant">
            <h2>Add a plant</h2>
            <p>This sheet is portaled into the frame, so it stays inside the bezel.</p>
            <button className="sample-btn sample-add" onClick={() => setSheet(false)}>
              Done
            </button>
          </div>,
          root
        )}
    </div>
  );
}
