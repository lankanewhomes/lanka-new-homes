"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PLANS } from "../plans";
import { askPath } from "../sample-pages";
import { photo } from "../sample-themes";

export const VILLAS = [
  { id: "garden", slug: "garden-villa", sqft: 1850, name: "Garden Villa", beds: "3 bedrooms", size: "1,850 sq ft", rooms: PLANS.gardenVilla, image: "1766603636671-484c4911a84b", text: "One storey of living space with a garden along its whole side. Every bedroom wakes up to green." },
  { id: "terrace", slug: "terrace-villa", sqft: 2420, name: "Terrace Villa", beds: "4 bedrooms", size: "2,420 sq ft", rooms: PLANS.terraceVilla, image: "1760067538559-49b2bfb5f42a", text: "A covered terrace runs the full width of the house, so dinner moves outside for most of the year." },
  { id: "pool", slug: "pool-villa", sqft: 3050, name: "Pool Villa", beds: "4 bedrooms and a study", size: "3,050 sq ft", rooms: PLANS.poolVilla, image: "1760067537639-0fb475c87657", text: "The living room is two floors high and opens straight onto your own pool. Six only, around the central garden." },
] as const;
export type VillaId = (typeof VILLAS)[number]["id"];

export type Plot = { number: number; x: number; y: number; w: number; h: number; villa: VillaId; reserved: boolean };
const RESERVED = [2, 3, 7, 11, 12, 16, 19, 24, 25, 28, 31];

// Thirty-two plots: a row along the top and bottom, four on each side, and six around the central garden.
export const PLOTS: Plot[] = [
  ...Array.from({ length: 9 }, (_, i) => ({ x: 140 + i * 80, y: 40, w: 77, h: 88, villa: "terrace" as VillaId })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: 875, y: 170 + i * 71, w: 88, h: 68, villa: "garden" as VillaId })),
  ...Array.from({ length: 9 }, (_, i) => ({ x: 780 - i * 80, y: 492, w: 77, h: 88, villa: "garden" as VillaId })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: 37, y: 383 - i * 71, w: 88, h: 68, villa: "garden" as VillaId })),
  ...Array.from({ length: 3 }, (_, i) => ({ x: 172, y: 178 + i * 89, w: 88, h: 86, villa: "pool" as VillaId })),
  ...Array.from({ length: 3 }, (_, i) => ({ x: 740, y: 178 + i * 89, w: 88, h: 86, villa: "pool" as VillaId })),
].map((plot, index) => ({ ...plot, number: index + 1, reserved: RESERVED.includes(index + 1) }));

const TREES = [[300, 196, 20], [336, 240, 14], [308, 300, 24], [330, 372, 18], [300, 424, 15], [384, 196, 15], [452, 188, 11], [560, 196, 18], [620, 184, 13], [690, 206, 20], [700, 276, 14], [676, 334, 22], [704, 408, 18], [630, 428, 13], [556, 432, 19], [470, 430, 14], [396, 424, 20], [22, 60, 24], [70, 100, 16], [74, 40, 13], [930, 62, 22], [972, 118, 15], [890, 106, 11], [40, 520, 21], [92, 566, 15], [934, 530, 22], [976, 584, 13], [884, 574, 11]] as const;

export const PLANTING = [
  ["Araliya", "at every front door"], ["Na", "along the entrance road"], ["Kumbuk", "beside the water garden"],
  ["Mango", "one in every back garden"], ["Jak", "kept where we found them"], ["Bamboo", "between you and next door"],
] as const;

/** The clickable site plan with the picked plot beside it. `title` is the heading; the availability page has its own. */
export function SitePlan({ plot, onPick, title }: { plot: Plot; onPick: (plot: Plot) => void; title: string }) {
  const [filter, setFilter] = useState<VillaId | null>(null);
  const villa = VILLAS.find((item) => item.id === plot.villa) ?? VILLAS[0];
  return (
    <section className="hal-plan" id="plan">
      <div className="hal-plan-head" data-rv="">
        <h2>{title}</h2>
        <div className="hal-filter" role="group" aria-label="Show one villa type">
          <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>All 32</button>
          {VILLAS.map((item) => <button type="button" key={item.id} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.name}s</button>)}
        </div>
      </div>
      <div className="hal-plan-body" data-rv="">
        <div className="hal-plan-scroll">
          <svg viewBox="0 0 1000 620" className="hal-map" aria-label="Site plan with 32 plots">
            <rect x="8" y="8" width="984" height="604" rx="46" className="hal-map-land" />
            <rect x="143" y="148" width="714" height="324" rx="26" className="hal-map-road" />
            <path d="M500 472V612" className="hal-map-road" />
            <path d="M400 250C440 210 560 214 596 252S640 372 580 392 440 408 402 372 366 286 400 250Z" className="hal-map-lawn" />
            <path d="M436 300c0-26 34-30 62-26s70 2 70 32-32 26-58 30-74-8-74-36Z" className="hal-map-pool" />
            <rect x="452" y="352" width="96" height="30" rx="3" className="hal-map-club" />
            <text x="500" y="371" textAnchor="middle" className="hal-map-club-text">Clubhouse</text>
            {TREES.map(([x, y, r]) => <g key={`${x}-${y}`} className="hal-map-tree"><circle cx={x} cy={y} r={r} /><circle cx={x + r * 0.25} cy={y - r * 0.2} r={r * 0.5} /></g>)}
            {PLOTS.map((item) => (
              <g
                key={item.number}
                role="button"
                tabIndex={0}
                aria-label={`Plot ${item.number}, ${item.reserved ? "reserved" : "available"}`}
                aria-pressed={item.number === plot.number}
                className={`hal-plot${item.reserved ? " is-reserved" : ""}${filter && item.villa !== filter ? " is-dim" : ""}`}
                onClick={() => onPick(item)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onPick(item);
                }}
              >
                <rect x={item.x} y={item.y} width={item.w} height={item.h} rx="3" className="hal-plot-land" />
                <rect x={item.x + 13} y={item.y + 13} width={item.w - 26} height={item.h - 26} rx="1" className="hal-plot-roof" />
                <text x={item.x + item.w / 2} y={item.y + item.h / 2 + 6} textAnchor="middle">{item.number}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="hal-plot-card" aria-live="polite">
          <p className="hal-plot-number">Plot {plot.number}</p>
          <p className={`hal-plot-status${plot.reserved ? " is-reserved" : ""}`}>{plot.reserved ? "Reserved" : "Available"}</p>
          <div className="hal-plot-photo"><Image key={villa.id} src={photo(villa.image, 900)} alt="" fill sizes="(min-width: 900px) 30vw, 100vw" className="smp-cover" /></div>
          <h3>{villa.name}</h3>
          <p>{villa.beds}, {villa.size}</p>
          <Link href={askPath("halcyon", `plot ${plot.number}`)} className="hal-button">{plot.reserved ? "Join the waiting list" : `Ask about plot ${plot.number}`}</Link>
        </div>
      </div>
    </section>
  );
}
