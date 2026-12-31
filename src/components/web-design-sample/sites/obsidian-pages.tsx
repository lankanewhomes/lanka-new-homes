"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanWalk } from "../plan-walk";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { photo } from "../sample-themes";
import { HOUSES } from "./obsidian-data";
import { ObsidianFrame } from "./obsidian-frame";
import "./obsidian-pages.css";

const to = (page: SamplePageId<"obsidian">) => samplePath("obsidian", page);
type HouseSlug = (typeof HOUSES)[number]["slug"];

const MORE = {
  monolith: {
    card: "1586871608370-4adee64d1794", hero: "1774516534469-207d101681e1", line: "One room. One court. One very long wall.",
    text: "The great room is thirty feet from end to end with nothing standing in it. The court beside it is planted once and then left to close in.",
    photos: ["1641999164451-c001c719c04d", "1655276584926-508a03f2ad00", "1778272617899-038ae0330471"],
  },
  courtyard: {
    card: "1717477443591-059dce7cd5d6", hero: "1774516534068-77422d9226e6", line: "Every room looks into the same square of sky.",
    text: "From the street you see a wall and a door. Everything else faces in. Rain falls in the middle of the house, and you can sit an arm's length away and stay dry.",
    photos: ["1682354535733-ee835e5c93b6", "1725544029886-f740b6e28596", "1778272617829-7074f9f4ca4f"],
  },
  pavilion: {
    card: "1613490493576-7fde63acd811", hero: "1791882895753-91928fe75c67", line: "A roof, a pool, and as little else as possible.",
    text: "The slab reaches twelve feet past the glass, so the living room sits in shade all day. The water in front doubles the sky and cools the air before it comes in.",
    photos: ["1758565811522-86b7ba4d5300", "1650886160147-c86927ad8f32", "1721222201438-b59e2bbca679"],
  },
} as const;

function VillasPage() {
  return (
    <ObsidianFrame>
      <main className="obsp-wall">
        <h1 className="smp-sr">Villas</h1>
        {HOUSES.map((house, index) => (
          <Link key={house.slug} href={to(house.slug)}>
            <Image src={photo(MORE[house.slug].card, 2200)} alt="" fill priority={index === 0} sizes="100vw" className="smp-cover" />
            <strong>{house.name}</strong>
            <span>{house.beds}, {house.size}. {house.state}.</span>
          </Link>
        ))}
      </main>
    </ObsidianFrame>
  );
}

function HousePage({ slug }: { slug: HouseSlug }) {
  const index = HOUSES.findIndex((house) => house.slug === slug);
  const house = HOUSES[index];
  const next = HOUSES[(index + 1) % HOUSES.length];
  const more = MORE[slug];
  return (
    <ObsidianFrame>
      <main>
        <section className="obsp-title">
          <h1 style={{ "--letters": house.name.length } as CSSProperties}>{house.name}</h1>
          <div data-track=""><Image src={photo(more.hero, 2400)} alt="" fill priority sizes="100vw" className="smp-cover" /></div>
        </section>
        <section className="obsp-say">
          <h2 data-rv="">{more.line}</h2>
          <div data-rv="">
            <p>{more.text}</p>
            <ul><li>{house.beds}</li><li>{house.size}</li><li>Two covered bays</li><li>{house.state}</li><li>Price on request</li></ul>
            <Link href={askPath("obsidian", house.name)}>{house.state === "Reserved" ? "Ask about the next one" : "Ask for the drawings"}</Link>
          </div>
        </section>
        <section className="obsp-plan"><PlanWalk rooms={house.rooms} sqft={house.sqft} label={`Floor plan of the ${house.name} villa`} /></section>
        <section className="obsp-shots">{more.photos.map((image) => <div key={image} data-track=""><Image src={photo(image, 2000)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /></div>)}</section>
        <Link href={to(next.slug)} className="obsp-next"><span>Next house</span><strong>{next.name}</strong></Link>
      </main>
    </ObsidianFrame>
  );
}

// The courtyard house cut in half. Court floor between x 380 and 820 at y 430; walls 200 tall on both sides, roofs reaching 60 inside.
const COURT = { left: 380, right: 820, floor: 430, roof: 230, eave: 60 };
const LIGHT_NOTES = [
  { until: 8, text: "First light touches the west wall. The kitchen, on that side, gets breakfast sun." },
  { until: 10, text: "The bright edge slides down the wall and reaches the floor." },
  { until: 14, text: "The sun is straight above. The court is white, the rooms under the slab stay dark and cool." },
  { until: 16, text: "Now it climbs the other side. The study gets its hour." },
  { until: 24, text: "Long shadows across the whole court. Somebody opens a bottle." },
] as const;

function ArchitecturePage() {
  const [time, setTime] = useState(9.5);
  // 6 am is the eastern horizon (right), noon is overhead, 6 pm the western one (left).
  const angle = ((time - 6) / 12) * Math.PI;
  const sun = { x: 600 + Math.cos(angle) * 520, y: 470 - Math.sin(angle) * 420 };
  const lean = Math.cos(angle) / Math.max(0.05, Math.sin(angle)); // sideways run for each unit of drop
  const open = { left: COURT.left + COURT.eave, right: COURT.right - COURT.eave };
  const land = (x: number) => {
    // Where a ray through the roof edge at x stops: on the floor, or part way down a wall.
    const drop = COURT.floor - COURT.roof;
    const end = x - lean * drop;
    if (end < COURT.left) return { x: COURT.left, y: COURT.roof + (x - COURT.left) / lean };
    if (end > COURT.right) return { x: COURT.right, y: COURT.roof + (x - COURT.right) / lean };
    return { x: end, y: COURT.floor };
  };
  const a = land(open.left);
  const b = land(open.right);
  const corners = [a.y < COURT.floor && b.y === COURT.floor ? [COURT.left, COURT.floor] : null, b.y < COURT.floor && a.y === COURT.floor ? [COURT.right, COURT.floor] : null].filter((point) => point !== null);
  const beam = [[open.left, COURT.roof], [a.x, a.y], ...corners, [b.x, b.y], [open.right, COURT.roof]].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  const hour = Math.floor(time);
  const clock = `${hour > 12 ? hour - 12 : hour}:${time % 1 ? "30" : "00"}`;
  return (
    <ObsidianFrame>
      <main>
        <section className="obsp-sun">
          <h1><span className="smp-sr">Light in the courtyard house at </span>{clock}</h1>
          <p aria-live="polite">{LIGHT_NOTES.find((note) => time < note.until)?.text}</p>
          <svg viewBox="0 0 1200 520" role="img" aria-label="A courtyard house cut in half, with sunlight falling into the court">
            <path d="M80 470A520 420 0 0 1 1120 470" fill="none" stroke="#555" strokeDasharray="2 10" strokeWidth="2" />
            <circle cx={sun.x} cy={sun.y} r="30" fill="#fff" />
            <rect x="150" y="230" width="230" height="200" fill="#161616" /><rect x="820" y="230" width="230" height="200" fill="#161616" />
            <rect x={COURT.left} y={COURT.roof} width={COURT.right - COURT.left} height="200" fill="#2b2b2b" />
            <path d={`M${beam}Z`} fill="#fff" />
            <path d="M600 430V330M600 372l-34-40M600 356l36-44" stroke="#000" strokeWidth="7" fill="none" /><circle cx="560" cy="318" r="34" /><circle cx="604" cy="296" r="42" /><circle cx="646" cy="310" r="30" />
            <path d="M120 208H440V230H120ZM760 208H1080V230H760ZM150 230H164V430H150ZM1036 230H1050V430H1036Z" fill="#fff" />
            <path d="M0 430H1200V438H0Z" fill="#fff" />
            <path d="M210 430v-32h90v32M900 430v-46h60v46M224 398v-22h62v22" fill="none" stroke="#8a8a8a" strokeWidth="4" />
          </svg>
          <label><span className="smp-sr">Time of day</span><input type="range" min={6.5} max={17.5} step={0.5} value={time} aria-valuetext={clock} onChange={(event) => setTime(Number(event.target.value))} /></label>
          <p className="obsp-sun-hint">Drag the sun across the day.</p>
        </section>
        <section className="obsp-rules">
          {[["Shade first.", "The roof was drawn before the rooms. Everything under it can be glass because nothing under it gets direct sun at noon.", "1569271836752-ed9351b75521"], ["Then air.", "Each room opens on two sides. The court pulls warm air up and out, so the fans do most of the work.", "1586871608370-4adee64d1794"], ["Then silence.", "Walls ten inches thick on the street side. You hear the rain and very little else.", "1717477443591-059dce7cd5d6"]].map(([title, text, image]) => (
            <article key={title}><div data-track=""><Image src={photo(image, 2000)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /></div><h2 data-rv="">{title}</h2><p data-rv="">{text}</p></article>
          ))}
        </section>
      </main>
    </ObsidianFrame>
  );
}

const SPEC = {
  Structure: [["Walls", "Board-marked concrete, 10 in on the street side"], ["Roof", "Concrete slab with insulation, ready for solar panels"], ["Floors", "Polished concrete, timber in bedrooms"], ["Windows", "Black steel frames, laminated glass, 10 ft tall"]],
  Kitchen: [["Worktop", "Honed black granite"], ["Cupboards", "Matt black, soft closing, to the ceiling"], ["Appliances", "Oven, hob, hood and dishwasher built in"], ["Wet kitchen", "Separate, with its own door to the yard"]],
  Bathrooms: [["Walls", "Micro-cement, no tile joints"], ["Fittings", "Wall-mounted, black"], ["Hot water", "Solar, with electric backup"]],
  Systems: [["Cooling", "Hidden units in every bedroom and the living room"], ["Lighting", "Four scenes, by wall switch or phone"], ["Power", "Three-phase supply, inverter and battery space"], ["Car", "EV charger at both bays"], ["Water", "2,000 gallon tank, rainwater to the garden"]],
  Security: [["Gate", "One, staffed all day and night"], ["Cameras", "Street side and shared areas only"], ["Doors", "Steel front door, keypad and key"]],
} as const;
type SpecGroup = keyof typeof SPEC;

function SpecificationPage() {
  const groups = Object.keys(SPEC) as SpecGroup[];
  const [group, setGroup] = useState<SpecGroup>("Structure");
  return (
    <ObsidianFrame>
      <main className="obsp-spec">
        <h1 className="smp-sr">Specification</h1>
        <div role="tablist" aria-label="Part of the house">{groups.map((name) => <button key={name} type="button" role="tab" id={`obsp-${name}`} aria-controls="obsp-panel" aria-selected={name === group} onClick={() => setGroup(name)}>{name}</button>)}</div>
        <dl key={group} id="obsp-panel" role="tabpanel" aria-labelledby={`obsp-${group}`}>{SPEC[group].map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        <p>The same in all six villas. If you want something else, ask before the walls are poured.</p>
      </main>
    </ObsidianFrame>
  );
}

function ContactPage() {
  return (
    <ObsidianFrame>
      <main className="obsp-visit">
        <h1>Visit.</h1>
        <div>
          <p>One family at a time. Allow an hour. The best light is at nine in the morning and four in the afternoon, so those go first.</p>
          <p>Not in Sri Lanka? We will walk through with a camera, at your hour.</p>
        </div>
        <div id="enquire"><SampleEnquiryForm interests={HOUSES.map((house) => house.name)} /></div>
      </main>
    </ObsidianFrame>
  );
}

export function ObsidianPage({ page }: { page: SamplePageId<"obsidian"> }) {
  switch (page) {
    case "villas": return <VillasPage />;
    case "monolith":
    case "courtyard":
    case "pavilion": return <HousePage slug={page} />;
    case "architecture": return <ArchitecturePage />;
    case "specification": return <SpecificationPage />;
    case "contact": return <ContactPage />;
  }
}
