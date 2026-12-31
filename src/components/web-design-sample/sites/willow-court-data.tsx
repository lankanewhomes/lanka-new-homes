"use client";

import { useState } from "react";

export const TYPES = {
  starter: { slug: "starter", floors: [720, 730], name: "Starter", facts: "3 bedrooms, 1,450 sq ft", text: "Two floors, a small garden at the back, and nothing you will not use." },
  family: { slug: "family", floors: [920, 930], name: "Family", facts: "4 bedrooms, 1,850 sq ft", text: "Four real bedrooms, and a study that becomes a playroom by Saturday." },
  corner: { slug: "corner", floors: [1020, 1030], name: "Corner", facts: "4 bedrooms and a study, 2,050 sq ft", text: "Garden on two sides, and morning light from both." },
} as const;

export const HOUSES = [
  { type: "corner", wall: "#e5533d", taken: false }, { type: "starter", wall: "#f3b72f", taken: true }, { type: "family", wall: "#3f8f6b", taken: false },
  { type: "family", wall: "#f7f0e0", taken: false }, { type: "starter", wall: "#3b6fb6", taken: false }, { type: "family", wall: "#f08a5d", taken: true },
  { type: "starter", wall: "#8cc5a2", taken: false }, { type: "family", wall: "#6c4a80", taken: false }, { type: "corner", wall: "#f3b72f", taken: false },
] as const;

export const AROUND = [
  { name: "Supermarket", minutes: 4, angle: 210 }, { name: "International school", minutes: 5, angle: 330 }, { name: "Pannipitiya", minutes: 8, angle: 95 },
  { name: "Kottawa expressway entrance", minutes: 10, angle: 30 }, { name: "Private hospital", minutes: 12, angle: 160 },
] as const;

export const QUESTIONS = [
  ["Can I buy from abroad?", "Yes. We can do viewings by video and send every paper by courier. Your lawyer in Sri Lanka can sign for you with a power of attorney."],
  ["Can I change the layout?", "Inside walls that do not hold anything up can move, if you tell us before the first floor is poured."],
  ["What does the monthly fee cover?", "The gate, the lane lights, the play area, the garden team and rubbish collection."],
  ["Is there space for a second car?", "Corner homes have two bays. For the others, there is visitor parking at the end of the lane."],
] as const;

export function House({ index, picked, onPick }: { index: number; picked: boolean; onPick: () => void }) {
  const house = HOUSES[index];
  const x = 20 + index * 130;
  const tall = house.type === "starter" ? 190 : house.type === "family" ? 218 : 236;
  const top = 340 - tall;
  const label = `Number ${index + 1}, ${TYPES[house.type].name} home, ${house.taken ? "sold" : "available"}`;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={picked}
      className="wil-house"
      onClick={onPick}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onPick();
      }}
    >
      {house.type === "family"
        ? <path d={`M${x - 3} ${top}L${x + 65} ${top - 50}L${x + 133} ${top}Z`} className="wil-roof" />
        : house.type === "corner"
          ? <path d={`M${x - 3} ${top}V${top - 34}L${x + 133} ${top - 12}V${top}Z`} className="wil-roof" />
          : <rect x={x - 3} y={top - 12} width="136" height="12" className="wil-roof" />}
      <rect x={x} y={top} width="130" height={tall} fill={house.wall} />
      {[0, 1].map((column) => (
        <g key={column}>
          <rect x={x + 18 + column * 54} y={top + 26} width="40" height="54" rx={house.type === "starter" ? 20 : 2} className="wil-window" />
          <path d={`M${x + 38 + column * 54} ${top + 26}v54M${x + 18 + column * 54} ${top + 53}h40`} className="wil-frame" />
        </g>
      ))}
      <path d={`M${x + 12} ${top + 98}h106M${x + 12} ${top + 84}h106${Array.from({ length: 9 }, (_, bar) => `M${x + 15 + bar * 12.5} ${top + 84}v14`).join("")}`} className="wil-rail" />
      <rect x={x + 16} y="254" width="36" height="86" rx={index % 2 ? 18 : 1} className="wil-door" />
      <circle cx={x + 45} cy="302" r="2.5" fill="#f7f0e0" />
      <rect x={x + 64} y="262" width="50" height="44" rx="2" className="wil-window" />
      <path d={`M${x + 89} 262v44`} className="wil-frame" />
      <path d={`M${x + 58} 340q4-24 18-16 6-14 18-4 14-8 18 8 8 2 6 12Z`} className="wil-bush" />
      <circle cx={x + 34} cy="238" r="12" className="wil-number" />
      <text x={x + 34} y="243" textAnchor="middle">{index + 1}</text>
    </g>
  );
}

const money = (value: number) => new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 }).format(value);

/** The monthly payment planner. */
export function Monthly() {
  const [price, setPrice] = useState(40);
  const [down, setDown] = useState(30);
  const [years, setYears] = useState(20);
  const [rate, setRate] = useState(12);
  const loan = price * 1_000_000 * (1 - down / 100);
  const monthlyRate = rate / 1200;
  const months = years * 12;
  const payment = (loan * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
  const fields = [
    { label: "Home price", value: price, set: setPrice, min: 10, max: 150, step: 1, text: `Rs. ${price} million` },
    { label: "You pay first", value: down, set: setDown, min: 10, max: 80, step: 5, text: `${down}%` },
    { label: "Loan length", value: years, set: setYears, min: 5, max: 30, step: 1, text: `${years} years` },
    { label: "Bank interest", value: rate, set: setRate, min: 5, max: 25, step: 0.5, text: `${rate}% a year` },
  ];
  return (
    <section className="wil-monthly" id="monthly">
      <div>
        <h2>What would it cost each month?</h2>
        <p>Move the sliders to your own numbers. They are only a starting point, not our prices or a bank&apos;s offer.</p>
        <p className="wil-payment" aria-live="polite"><strong>Rs. {money(Math.round(payment / 100) * 100)}</strong> a month, on a loan of Rs. {money(Math.round(loan / 100_000) / 10)} million</p>
      </div>
      <div className="wil-sliders">
        {fields.map((field) => (
          <label key={field.label}>
            <span>{field.label}</span><output>{field.text}</output>
            <input type="range" min={field.min} max={field.max} step={field.step} value={field.value} onChange={(event) => field.set(Number(event.target.value))} />
          </label>
        ))}
      </div>
    </section>
  );
}

/** Rings of five, ten and fifteen minutes around the lane. `active` lights one place up. */
export function RingMap({ active }: { active?: number }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true">
      {[270, 180, 90].map((radius, index) => <g key={radius}><circle cx="300" cy="300" r={radius} className={`wil-ring is-${index}`} /><text x="300" y={300 - radius + 24} textAnchor="middle">{[15, 10, 5][index]} min</text></g>)}
      {AROUND.map((place) => {
        const radians = (place.angle * Math.PI) / 180;
        const lit = AROUND.indexOf(place) === active;
          return <circle key={place.name} cx={(300 + Math.sin(radians) * place.minutes * 18).toFixed(1)} cy={(300 - Math.cos(radians) * place.minutes * 18).toFixed(1)} r={lit ? 21 : 13} className={lit ? "wil-pin is-on" : "wil-pin"} />;
      })}
      <path d="M276 306v-26l24-20 24 20v26Z" className="wil-home" />
    </svg>
  );
}
