"use client";

import { useState } from "react";
import { PlanDrawing, roomLabel, type PlanRoom } from "./plan-drawing";

const isInside = ([kind]: PlanRoom) => kind !== "deck" && kind !== "garden" && kind !== "pool" && kind !== "car";

/** A floor plan with its rooms listed beside it. Pointing at a room, or tapping it, lights it up on the plan. Room sizes are worked out from
 * the drawing and the home's floor area, so the two always agree. */
export function PlanWalk({ rooms, label, sqft }: { rooms: readonly PlanRoom[]; label: string; sqft: number }) {
  const [active, setActive] = useState<number | null>(null);
  const area = rooms.filter(isInside).reduce((sum, [, , , w, h]) => sum + w * h, 0);
  const feet = Math.sqrt(sqft / area);
  const names = rooms.map((room, index) => {
    const name = roomLabel(room);
    const before = rooms.slice(0, index).filter((other) => roomLabel(other) === name).length + (name === "Bedroom" ? 1 : 0);
    return before ? `${name} ${before + 1}` : name;
  });
  return (
    <div className="smp-walk">
      <PlanDrawing rooms={rooms} label={label} highlight={active} />
      <ol onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}>
        {rooms.map(([, x, y, w, h], index) => (
          <li key={`${x}-${y}`}>
            <button type="button" aria-pressed={active === index} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}>
              <span>{names[index]}</span>
              <span>{Math.round(w * feet)} x {Math.round(h * feet)} ft</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
