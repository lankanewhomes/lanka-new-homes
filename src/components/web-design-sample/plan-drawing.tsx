// Furnished floor plans for the sample sites, drawn from a list of rooms on a 400 x 260 sheet. Walls, windows, doors and furniture are worked
// out from the rooms, so a plan is only its rooms. Illustrative drawings, not anybody's real plans.
import type { ReactNode } from "react";

type RoomKind = "living" | "dining" | "kitchen" | "bed" | "bath" | "study" | "stair" | "hall" | "deck" | "garden" | "pool" | "car";
export type PlanRoom = readonly [kind: RoomKind, x: number, y: number, w: number, h: number, label?: string];

const OUTSIDE: readonly RoomKind[] = ["deck", "garden", "pool", "car"];
const OPEN_PLAN: readonly RoomKind[] = ["living", "dining", "kitchen", "hall"];
const DOOR_ONTO: readonly RoomKind[] = ["hall", "stair", "living", "dining", "study", "kitchen", "bed"];
const LABELS: Record<RoomKind, string> = {
  living: "Living", dining: "Dining", kitchen: "Kitchen", bed: "Bedroom", bath: "Bath", study: "Study",
  stair: "Stairs", hall: "Entry", deck: "Deck", garden: "Garden", pool: "Pool", car: "Parking",
};

export const roomLabel = ([kind, , , , , text]: PlanRoom) => text ?? LABELS[kind];

type Edge = { vertical: boolean; at: number; from: number; to: number };

/** The stretch of wall two rooms share, if any. */
function sharedWall(a: PlanRoom, b: PlanRoom): Edge | null {
  const [, ax, ay, aw, ah] = a;
  const [, bx, by, bw, bh] = b;
  const y: [number, number] = [Math.max(ay, by), Math.min(ay + ah, by + bh)];
  const x: [number, number] = [Math.max(ax, bx), Math.min(ax + aw, bx + bw)];
  if (y[1] - y[0] > 20 && (ax + aw === bx || bx + bw === ax)) return { vertical: true, at: ax + aw === bx ? bx : ax, from: y[0], to: y[1] };
  if (x[1] - x[0] > 20 && (ay + ah === by || by + bh === ay)) return { vertical: false, at: ay + ah === by ? by : ay, from: x[0], to: x[1] };
  return null;
}

function Line({ edge, from, to, className }: { edge: Edge; from: number; to: number; className: string }) {
  return edge.vertical
    ? <line x1={edge.at} x2={edge.at} y1={from} y2={to} className={className} />
    : <line x1={from} x2={to} y1={edge.at} y2={edge.at} className={className} />;
}

function furniture([kind, x, y, w, h]: PlanRoom): ReactNode {
  const cx = x + w / 2;
  const cy = y + (h - 14) / 2;
  switch (kind) {
    case "bed": {
      const bw = Math.min(46, w - 22);
      const bh = Math.min(50, h - 34);
      const top = y + 7;
      return <><rect x={cx - bw / 2} y={top} width={bw} height={bh} rx="2" /><rect x={cx - bw / 2 + 3} y={top + 3} width={bw / 2 - 5} height="9" rx="2" /><rect x={cx + 2} y={top + 3} width={bw / 2 - 5} height="9" rx="2" /><path d={`M${cx - bw / 2} ${top + 18}h${bw}`} /></>;
    }
    case "living": {
      const sw = Math.min(76, w - 40);
      return <><rect x={cx - sw / 2 - 8} y={cy - 26} width={sw + 16} height="54" className="smp-plan-rug" /><rect x={cx - sw / 2} y={cy - 22} width={sw} height="16" rx="3" /><path d={`M${cx - sw / 6} ${cy - 22}v16M${cx + sw / 6} ${cy - 22}v16`} /><rect x={cx - 15} y={cy + 1} width="30" height="13" rx="1" /><rect x={cx + sw / 2 - 13} y={cy} width="14" height="17" rx="3" /></>;
    }
    case "dining": {
      const tw = Math.min(40, w - 36);
      return <><rect x={cx - tw / 2} y={cy - 9} width={tw} height="18" rx="2" />{[-1, 0, 1].flatMap((i) => [-1, 1].map((side) => <circle key={`${i}${side}`} cx={cx + (i * tw) / 3} cy={cy + side * 14} r="3.6" />))}</>;
    }
    case "kitchen":
      return <><path d={`M${x + 4} ${y + 15}h${w - 8}`} /><circle cx={x + 13} cy={y + 9} r="2.4" /><circle cx={x + 21} cy={y + 9} r="2.4" /><rect x={x + w - 26} y={y + 5} width="15" height="7" rx="1.5" />{h > 74 ? <rect x={cx - Math.min(20, w / 4)} y={cy + 3} width={Math.min(40, w / 2)} height="12" rx="1" /> : null}</>;
    case "bath":
      return <><rect x={x + 6} y={y + 6} width={Math.min(15, w / 3)} height={Math.min(32, h - 26)} rx="5" /><ellipse cx={x + w - 12} cy={y + 13} rx="5" ry="6" /><rect x={x + w - 18} y={y + 25} width="12" height="8" rx="2" /></>;
    case "study":
      return <><rect x={x + 7} y={y + 7} width={w - 14} height="12" /><circle cx={cx} cy={y + 27} r="5" /></>;
    case "stair":
      return <path d={Array.from({ length: Math.floor((h - 26) / 6) }, (_, i) => `M${x + 8} ${y + 8 + i * 6}h${w - 16}`).join("")} />;
    case "deck":
      return <path d={Array.from({ length: Math.floor(w / 12) }, (_, i) => `M${x + 8 + i * 12} ${y + 3}v${h - 6}`).join("")} className="smp-plan-faint" />;
    case "garden":
      return <>{[[0.3, 0.2, 11], [0.68, 0.42, 14], [0.32, 0.68, 12]].map(([fx, fy, r]) => <g key={fy}><circle cx={x + w * fx} cy={y + h * fy} r={Math.min(r, w / 5)} /><circle cx={x + w * fx} cy={y + h * fy} r="1.5" /></g>)}</>;
    case "pool":
      return <path d={[0.3, 0.5].map((f) => `M${x + 12} ${y + h * f}q8 -5 16 0t16 0t16 0`).join("")} />;
    case "car":
      return <><rect x={cx - 15} y={y + 16} width="30" height={Math.min(62, h - 40)} rx="8" /><path d={`M${cx - 11} ${y + 32}h22M${cx - 11} ${y + 58}h22`} /></>;
    default:
      return null;
  }
}

/** `highlight`: index of a room to light up. */
export function PlanDrawing({ rooms, label, highlight }: { rooms: readonly PlanRoom[]; label: string; highlight?: number | null }) {
  const lit = highlight === null || highlight === undefined ? undefined : rooms[highlight];
  const inside = rooms.filter(([kind]) => !OUTSIDE.includes(kind));
  const windows: ReactNode[] = [];
  const openings: ReactNode[] = [];

  inside.forEach((room, index) => {
    const [kind, x, y, w, h] = room;
    if (kind !== "bath" && kind !== "stair" && kind !== "hall") {
      const edges: Edge[] = [
        { vertical: false, at: y, from: x, to: x + w }, { vertical: false, at: y + h, from: x, to: x + w },
        { vertical: true, at: x, from: y, to: y + h }, { vertical: true, at: x + w, from: y, to: y + h },
      ];
      edges.forEach((edge, side) => {
        const mid = (edge.from + edge.to) / 2;
        const onWall = inside.some((other) => {
          if (other === room) return false;
          const [, ox, oy, ow, oh] = other;
          return edge.vertical
            ? (ox === edge.at || ox + ow === edge.at) && oy < mid && oy + oh > mid
            : (oy === edge.at || oy + oh === edge.at) && ox < mid && ox + ow > mid;
        });
        if (!onWall) windows.push(<Line key={`${index}-${side}`} edge={edge} from={mid - (mid - edge.from) * 0.56} to={mid + (mid - edge.from) * 0.56} className="smp-plan-window" />);
      });
    }

    if (OPEN_PLAN.includes(kind)) {
      inside.slice(index + 1).forEach((other, offset) => {
        const wall = OPEN_PLAN.includes(other[0]) ? sharedWall(room, other) : null;
        if (wall) openings.push(<Line key={`o${index}-${offset}`} edge={wall} from={wall.from + (wall.to - wall.from) * 0.18} to={wall.to - (wall.to - wall.from) * 0.18} className="smp-plan-gap" />);
      });
      return;
    }
    if (kind === "stair") return;
    const wall = DOOR_ONTO
      .flatMap((onto) => inside.filter((other) => other !== room && other[0] === onto).map((other) => sharedWall(room, other)))
      .find((edge) => edge !== null);
    if (!wall) return;
    const start = wall.from + 5;
    const size = 15;
    // The leaf swings into this room, whichever side of the wall it is on.
    const into = wall.vertical ? (wall.at === x ? 1 : -1) : (wall.at === y ? 1 : -1);
    const leaf = wall.vertical
      ? `M${wall.at} ${start}h${size * into}A${size} ${size} 0 0 ${into > 0 ? 1 : 0} ${wall.at} ${start + size}`
      : `M${start} ${wall.at}v${size * into}A${size} ${size} 0 0 ${into > 0 ? 0 : 1} ${start + size} ${wall.at}`;
    openings.push(<g key={`d${index}`}><Line edge={wall} from={start} to={start + size} className="smp-plan-gap" /><path d={leaf} className="smp-plan-door" /></g>);
  });

  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={label} className="smp-plan-svg">
      {rooms.filter(([kind]) => OUTSIDE.includes(kind)).map((room) => (
        <g key={`${room[1]}-${room[2]}`} className={`smp-plan-outside is-${room[0]}`}>
          <rect x={room[1]} y={room[2]} width={room[3]} height={room[4]} />
          <g className="smp-plan-furniture">{furniture(room)}</g>
        </g>
      ))}
      {inside.map((room) => <rect key={`${room[1]}-${room[2]}`} x={room[1]} y={room[2]} width={room[3]} height={room[4]} className="smp-plan-room" />)}
      {lit ? <rect x={lit[1]} y={lit[2]} width={lit[3]} height={lit[4]} className="smp-plan-lit" /> : null}
      {openings}
      {windows}
      <g className="smp-plan-furniture">{inside.map((room) => <g key={`${room[1]}-${room[2]}`}>{furniture(room)}</g>)}</g>
      {rooms.map((room) => (
        <text key={`${room[1]}-${room[2]}`} x={room[1] + room[3] / 2} y={room[2] + room[4] - 7} textAnchor="middle" className="smp-plan-label">{roomLabel(room)}</text>
      ))}
    </svg>
  );
}
