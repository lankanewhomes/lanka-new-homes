"use client";

import { PLANS } from "../plans";

export const FLOORS = 28;
export const BUILT = 19;

export const HOMES = [
  { id: "studio", slug: "studio", sqft: 550, name: "Studio", floors: [3, 12], size: "550 sq ft", rooms: PLANS.studio, text: "One open room with a balcony across its whole width, and a kitchen that stays out of the way." },
  { id: "two", slug: "two-bedroom", sqft: 980, name: "Two-bedroom", floors: [13, 24], size: "980 sq ft", rooms: PLANS.twoBedroom, text: "Bedrooms at one end, living at the other, and a bathroom each." },
  { id: "penthouse", slug: "penthouse", sqft: 1650, name: "Penthouse", floors: [25, 27], size: "1,650 sq ft", rooms: PLANS.penthouse, text: "Three bedrooms and a study behind a terrace that runs the full front of the building." },
] as const;

// What the city looks like as you go up. Real Colombo photographs, standing in for a view study.
export const VIEWS = [
  { from: 22, id: "1791530431242-4e985c503bd1", text: "Clear to the horizon. You watch the weather arrive from the sea." },
  { from: 15, id: "1791530431675-c66814a74820", text: "Over the rooftops, with the whole city turning gold at six." },
  { from: 8, id: "1765153743359-cfd5b64b2b64", text: "The ocean starts to show between the towers." },
  { from: 1, id: "1765153743373-488f6107948d", text: "Eye level with the city, close enough to see the lights come on." },
] as const;

export const homeOn = (floor: number) => HOMES.find((home) => floor >= home.floors[0] && floor <= home.floors[1]);

export function Tower({ floor, onPick, built = FLOORS }: { floor: number; onPick: (floor: number) => void; built?: number }) {
  return (
    <svg viewBox="0 0 220 660" className="mer-tower" aria-hidden="true">
      <path d="M110 6v32" className="mer-tower-mast" />
      {Array.from({ length: FLOORS }, (_, index) => {
        const level = FLOORS - index;
        const y = 38 + index * 21;
        const inset = level > 24 ? 22 : 8;
        return (
          <g key={level} className={`mer-floor${level === floor ? " is-on" : ""}${level > built ? " is-planned" : ""}`} onClick={() => onPick(level)} onPointerEnter={(event) => event.pointerType === "mouse" && onPick(level)}>
            <rect x={inset} y={y} width={220 - inset * 2} height="21" className="mer-floor-slab" />
            {Array.from({ length: 9 }, (_, column) => {
              const lit = (level * 7 + column * 13 + ((level * column) % 5)) % 6 < 2;
              const width = (220 - inset * 2 - 14) / 9;
              return <rect key={column} x={inset + 8 + column * width} y={y + 4} width={width - 3} height="13" className={lit ? "mer-window is-lit" : "mer-window"} />;
            })}
          </g>
        );
      })}
      <path d="M0 638h220" className="mer-tower-mast" />
    </svg>
  );
}
