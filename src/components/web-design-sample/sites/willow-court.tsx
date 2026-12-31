"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./willow-court.css";

const LINKS = [["#street", "The street"], ["#inside", "Inside"], ["#monthly", "Monthly payment"], ["#around", "Around here"], ["#questions", "Questions"]] as const;

const TYPES = {
  starter: { name: "Starter", facts: "3 bedrooms, 1,450 sq ft", text: "Two floors, a small garden at the back, and nothing you will not use." },
  family: { name: "Family", facts: "4 bedrooms, 1,850 sq ft", text: "Four real bedrooms, and a study that becomes a playroom by Saturday." },
  corner: { name: "Corner", facts: "4 bedrooms and a study, 2,050 sq ft", text: "Garden on two sides, and morning light from both." },
} as const;

const HOUSES = [
  { type: "corner", wall: "#e5533d", taken: false }, { type: "starter", wall: "#f3b72f", taken: true }, { type: "family", wall: "#3f8f6b", taken: false },
  { type: "family", wall: "#f7f0e0", taken: false }, { type: "starter", wall: "#3b6fb6", taken: false }, { type: "family", wall: "#f08a5d", taken: true },
  { type: "starter", wall: "#8cc5a2", taken: false }, { type: "family", wall: "#6c4a80", taken: false }, { type: "corner", wall: "#f3b72f", taken: false },
] as const;

const PHOTOS = [
  { id: "1737898415581-7dea57a1905b", text: "Kitchen and dining, one room" },
  { id: "1687946803051-51da173a9f55", text: "The study, on a Saturday" },
  { id: "1682101282433-2869e63d74c7", text: "Two minutes from every door" },
] as const;

const AROUND = [
  { name: "Supermarket", minutes: 4, angle: 210 }, { name: "International school", minutes: 5, angle: 330 }, { name: "Pannipitiya", minutes: 8, angle: 95 },
  { name: "Kottawa expressway entrance", minutes: 10, angle: 30 }, { name: "Private hospital", minutes: 12, angle: 160 },
] as const;

const STEPS = [["Reserve", "Pick a house and hold it with a booking deposit."], ["Sign", "One agreement, with every payment date on it."], ["Pay as it rises", "Each instalment follows a finished stage."], ["Move in", "We walk through it together, then hand you the keys."]] as const;

const QUESTIONS = [
  ["Can I buy from abroad?", "Yes. We can do viewings by video and send every paper by courier. Your lawyer in Sri Lanka can sign for you with a power of attorney."],
  ["Can I change the layout?", "Inside walls that do not hold anything up can move, if you tell us before the first floor is poured."],
  ["What does the monthly fee cover?", "The gate, the lane lights, the play area, the garden team and rubbish collection."],
  ["Is there space for a second car?", "Corner homes have two bays. For the others, there is visitor parking at the end of the lane."],
] as const;

function House({ index, picked, onPick }: { index: number; picked: boolean; onPick: () => void }) {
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

function Monthly() {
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

export function WillowCourtSite({ embedded = false }: { embedded?: boolean }) {
  const [picked, setPicked] = useState(2);
  const [asked, setAsked] = useState(false);
  const [upstairs, setUpstairs] = useState(false);
  const house = HOUSES[picked];
  const type = TYPES[house.type];
  return (
    <SampleShell theme={SAMPLE_THEMES.willowCourt} embedded={embedded}>
      <SampleHeader brand="Willow Court" label="Willow Court" links={LINKS} cta="Visit us" />
      <main>
        <section className="wil-hero" id="street">
          <div className="wil-hero-copy">
            <h1>Pick a door.</h1>
            <p>Eighteen townhouses on one friendly lane in Kottawa. Here are the first nine. Tap a house to look inside.</p>
          </div>
          <div className="wil-street">
            <svg viewBox="0 0 1210 372" aria-label="The street, with nine houses to choose from">
              <circle cx="1080" cy="44" r="30" className="wil-sun" />
              {HOUSES.map((_, index) => index !== picked && <House key={index} index={index} picked={false} onPick={() => { setPicked(index); setAsked(true); }} />)}
              <House key={picked} index={picked} picked onPick={() => setAsked(true)} />
              <rect y="340" width="1210" height="32" className="wil-lane" />
              <path d="M0 356h1210" className="wil-lane-line" />
            </svg>
          </div>
          <div className="wil-pick" aria-live="polite">
            <p className="wil-pick-number" style={{ "--wall": house.wall } as CSSProperties}>{picked + 1}</p>
            <div><h2>{type.name} home</h2><p>{type.facts}</p></div>
            <p>{type.text}</p>
            <a href="#enquire" className="wil-button">{house.taken ? "Sold. Ask for one like it" : `Ask about number ${picked + 1}`}</a>
          </div>
        </section>

        <section className="wil-inside" id="inside">
          <div className="wil-inside-head">
            <h2>Inside the Family home.</h2>
            <div role="group" aria-label="Choose a floor" className="wil-toggle">
              <button type="button" aria-pressed={!upstairs} onClick={() => setUpstairs(false)}>Downstairs</button>
              <button type="button" aria-pressed={upstairs} onClick={() => setUpstairs(true)}>Upstairs</button>
            </div>
          </div>
          <PlanDrawing rooms={upstairs ? PLANS.townhouseUpper : PLANS.townhouseGround} label={upstairs ? "Upstairs floor plan" : "Downstairs floor plan"} />
          <div className="wil-photos">
            {PHOTOS.map((item) => <figure key={item.id} data-rv=""><div><Image src={photo(item.id, 1200)} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" className="smp-cover" /></div><figcaption>{item.text}</figcaption></figure>)}
          </div>
        </section>

        <Monthly />

        <section className="wil-steps">
          <h2 data-rv="">Four steps from here to the keys.</h2>
          <ol>{STEPS.map(([title, text]) => <li key={title} data-rv=""><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </section>

        <section className="wil-around" id="around">
          <svg viewBox="0 0 600 600" aria-hidden="true">
            {[270, 180, 90].map((radius, index) => <g key={radius}><circle cx="300" cy="300" r={radius} className={`wil-ring is-${index}`} /><text x="300" y={300 - radius + 24} textAnchor="middle">{[15, 10, 5][index]} min</text></g>)}
            {AROUND.map((place) => {
              const radians = (place.angle * Math.PI) / 180;
              return <circle key={place.name} cx={(300 + Math.sin(radians) * place.minutes * 18).toFixed(1)} cy={(300 - Math.cos(radians) * place.minutes * 18).toFixed(1)} r="13" className="wil-pin" />;
            })}
            <path d="M276 306v-26l24-20 24 20v26Z" className="wil-home" />
          </svg>
          <div>
            <h2 data-rv="">School is five minutes away. So is breakfast.</h2>
            <ul>{AROUND.map((place) => <li key={place.name} data-rv=""><span>{place.name}</span><strong>{place.minutes} min</strong></li>)}</ul>
          </div>
        </section>

        <section className="wil-questions" id="questions">
          <h2 data-rv="">Things families ask us.</h2>
          <div>{QUESTIONS.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>

        <section className="wil-enquire" id="enquire">
          <div>
            <h2>Come and see the lane.</h2>
            <p>Bring the children, there is a playground. Leave a number from any country and we will call to fix a time.</p>
          </div>
          <SampleEnquiryForm interests={Object.values(TYPES).map((item) => `${item.name} home`)} chosen={asked ? `number ${picked + 1}` : undefined} />
        </section>
      </main>
      <footer className="wil-footer"><p>{SAMPLE_NOTE}</p></footer>
    </SampleShell>
  );
}
