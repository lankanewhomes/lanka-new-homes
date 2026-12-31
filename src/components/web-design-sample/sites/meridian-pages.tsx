"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanWalk } from "../plan-walk";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { useScrollScene } from "../sample-shell";
import { photo } from "../sample-themes";
import { BUILT, FLOORS, HOMES, Tower } from "./meridian-data";
import { MeridianFrame } from "./meridian-frame";
import "./meridian-pages.css";

const to = (page: SamplePageId<"meridian">) => samplePath("meridian", page);
type HomeId = (typeof HOMES)[number]["id"];

const MORE = {
  studio: {
    day: "1702014862053-946a122b920d", night: "1561748198-9deb2f073078", card: "1702014857653-dcea938d51f0",
    line: "Small on paper. Tall in every other way.",
    text: "The kitchen folds along one wall and the bed sits by the glass, so the middle of the room stays empty. That empty part is what you will use most.",
    taken: [4, 5, 8, 9, 11],
  },
  two: {
    day: "1759691337957-ebc9ed54dc44", night: "1788927796219-35f6c27e6422", card: "1592839656073-833413ae8874",
    line: "Two bedrooms that never hear each other.",
    text: "One at each corner, with the living room between them. Rent out a room, work from one, or put the baby in it.",
    taken: [14, 18, 19, 22],
  },
  penthouse: {
    day: "1715985160053-d339e8b6eb94", night: "1672082546749-f8b3e92f21d7", card: "1781249144275-c04daed37031",
    line: "Three floors of these. Then the sky lounge.",
    text: "The lift opens into your own hall. The terrace runs the full front of the building, deep enough for a table for ten.",
    taken: [26],
  },
} as const;

const floorsOf = (home: (typeof HOMES)[number]) => Array.from({ length: home.floors[1] - home.floors[0] + 1 }, (_, index) => home.floors[0] + index);
const isTaken = (id: HomeId, floor: number) => (MORE[id].taken as readonly number[]).includes(floor);

const FINISHES = [["Floors", "Large-format porcelain, timber in the bedrooms"], ["Kitchen", "Built-in oven, hob and hood, stone worktop"], ["Glass", "Double, floor to ceiling, tinted against the west sun"], ["Cooling", "Air conditioning in every bedroom and the living room"], ["Power", "Backup for lifts, lights, fridge and one socket per room"], ["Internet", "Fibre to a cupboard by the front door"]] as const;

function HomesPage() {
  return (
    <MeridianFrame solid>
      <main>
        <section className="merp-stack">
          <h1>Go up. The rooms get bigger.</h1>
          <div>
            {[...HOMES].reverse().map((home) => (
              <Link key={home.id} href={to(home.slug)} style={{ "--floors": home.floors[1] - home.floors[0] + 1 } as CSSProperties}>
                <Image src={photo(MORE[home.id].card, 2000)} alt="" fill priority sizes="100vw" className="smp-cover" />
                <span className="merp-stack-floors">{home.floors[0]} to {home.floors[1]}</span>
                <strong>{home.name}</strong>
                <span>{home.size}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="merp-finish">
          <h2 data-rv="">In every home, on every floor.</h2>
          <dl>{FINISHES.map(([name, text]) => <div key={name} data-rv=""><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        </section>
      </main>
    </MeridianFrame>
  );
}

function HomePage({ id }: { id: HomeId }) {
  const [night, setNight] = useState(true);
  const index = HOMES.findIndex((home) => home.id === id);
  const home = HOMES[index];
  const next = HOMES[(index + 1) % HOMES.length];
  const more = MORE[id];
  return (
    <MeridianFrame>
      <main>
        <section className={`merp-room${night ? " is-night" : ""}`}>
          <Image src={photo(more.day, 2400)} alt={`Inside the ${home.name.toLowerCase()} by day`} fill priority sizes="100vw" className="smp-cover" />
          <Image src={photo(more.night, 2400)} alt="The city from a dark room at night" fill loading="eager" sizes="100vw" className="smp-cover merp-room-night" />
          <h1>{home.name}</h1>
          <button type="button" role="switch" aria-checked={night} onClick={() => setNight(!night)} className="merp-switch"><i aria-hidden="true" /><span>{night ? "Turn the day on" : "Wait for the evening"}</span></button>
        </section>
        <section className="merp-about">
          <h2 data-rv="">{more.line}</h2>
          <div data-rv="">
            <p>{more.text}</p>
            <dl>
              <div><dt>Size</dt><dd>{home.size}</dd></div>
              <div><dt>Floors</dt><dd>{home.floors[0]} to {home.floors[1]}</dd></div>
              <div><dt>Parking</dt><dd>{id === "penthouse" ? "2 bays" : "1 bay"}, with EV charging</dd></div>
              <div><dt>Price</dt><dd>On request</dd></div>
            </dl>
          </div>
        </section>
        <section className="merp-plan"><PlanWalk rooms={home.rooms} sqft={home.sqft} label={`Floor plan of the ${home.name}`} /></section>
        <section className="merp-floors">
          <h2 data-rv="">Which floor?</h2>
          <ul>
            {floorsOf(home).reverse().map((floor) => (
              <li key={floor}>{isTaken(id, floor) ? <span>{floor}<small>Reserved</small></span> : <Link href={askPath("meridian", `${home.name}, floor ${floor}`)}>{floor}<small>Ask about it</small></Link>}</li>
            ))}
          </ul>
        </section>
        <Link href={to(next.slug)} className="merp-next"><span>{next.floors[0] > home.floors[0] ? "Going up" : "Back down to"}</span><strong>{next.name}</strong></Link>
      </main>
    </MeridianFrame>
  );
}

const HOURS = [
  { name: "Lobby desk", floor: 1, from: 0, to: 24, text: "Somebody is always awake." },
  { name: "Pool", floor: 2, from: 6, to: 21, text: "Lengths before breakfast, floating after work." },
  { name: "Gym", floor: 2, from: 5, to: 23, text: "Opens before the traffic does." },
  { name: "Work floor", floor: 2, from: 7, to: 22, text: "Desks, call rooms, and coffee that is not yours to clean up." },
  { name: "Children's room", floor: 2, from: 9, to: 19, text: "Soft floor, loud paint, a window for parents." },
  { name: "Sky lounge", floor: 28, from: 16, to: 24, text: "Opens in time for the sunset." },
] as const;
const clock = (hour: number) => `${hour % 12 === 0 ? 12 : hour % 12}${hour % 24 < 12 ? " am" : " pm"}`;
const SPACES = [["1737898415581-7dea57a1905b", "Work floor, floor 2"], ["1797674644288-ead2dea5f0bd", "Sky lounge, floor 28"], ["1790611180279-fe5a0c942797", "Lobby, floor 1"]] as const;

function BuildingPage() {
  const [hour, setHour] = useState(18);
  const open = HOURS.filter((item) => hour >= item.from && hour < item.to);
  return (
    <MeridianFrame solid>
      <main>
        <section className="merp-hours" style={{ "--hour": hour } as CSSProperties}>
          <h1>It is {clock(hour)}. {open.length === HOURS.length ? "Everything is" : open.length === 1 ? "The lobby is" : `${open.length} places are`} open.</h1>
          <div className="merp-hours-chart">
            {HOURS.map((item) => {
              const on = open.includes(item);
              return (
                <div key={item.name} className={on ? "is-open" : undefined}>
                  <p><strong>{item.name}</strong><span>Floor {item.floor}</span></p>
                  <i style={{ "--from": item.from, "--to": item.to } as CSSProperties}><span>{on ? item.text : `Opens at ${clock(item.from)}`}</span></i>
                </div>
              );
            })}
            <b aria-hidden="true" />
          </div>
          <label><span className="smp-sr">Hour of the day</span><input type="range" min={0} max={23} value={hour} aria-valuetext={clock(hour)} onChange={(event) => setHour(Number(event.target.value))} /></label>
          <p className="merp-hours-hint">Slide through a day in the building.</p>
        </section>
        <section className="merp-spaces">
          {SPACES.map(([image, text]) => <figure key={image} data-rv=""><div><Image src={photo(image, 1800)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /></div><figcaption>{text}</figcaption></figure>)}
        </section>
        <section className="merp-safe">
          <h2 data-rv="">The parts you hope to forget about.</h2>
          <p data-rv="">Two lifts for people and one for sofas. A generator that covers all three. Water for two days in the tank. Sprinklers and two staircases on every floor, and a card for each door, including the one to the roof.</p>
        </section>
      </main>
    </MeridianFrame>
  );
}

const REPORTS = [
  { floor: 0, when: "Month 1 to 6", title: "Down before up", text: "Piling, two basement levels, and a very large hole that the neighbours were patient about.", image: "1564995408557-f12ea1e4ecf1" },
  { floor: 4, when: "Month 7 to 9", title: "Out of the ground", text: "The lobby and the pool floor are poured. The crane goes up and stays for two years.", image: "1565862452829-e33c0b781ea3" },
  { floor: 12, when: "Month 10 to 14", title: "The studios are all there", text: "A floor every eight days by now. The first test windows go in on floor 3.", image: "1567662591248-865b3397d4ae" },
  { floor: BUILT, when: "This month", title: "Halfway through the two-bedrooms", text: "Glass is following six floors behind the concrete. The first show home opens on floor 5.", image: "1701880725799-1b44b7ad4805" },
] as const;

function ProgressPage() {
  const { ref, scene } = useScrollScene<HTMLElement>(REPORTS.length);
  const report = REPORTS[scene];
  return (
    <MeridianFrame solid>
      <main>
        <section ref={ref} className="merp-progress" style={{ "--scenes": REPORTS.length } as CSSProperties}>
          <div className="merp-progress-pin">
            <Tower floor={report.floor} built={report.floor} onPick={() => {}} />
            <div>
              <h1>{report.floor ? `Floor ${report.floor} of ${FLOORS}` : "Below ground"}</h1>
              <div className="merp-progress-note" key={report.title}><p>{report.when}</p><h2>{report.title}</h2><p>{report.text}</p></div>
            </div>
            <div className="merp-progress-photo">{REPORTS.map((item, index) => <Image key={item.image} src={photo(item.image, 1400)} alt="" fill loading="eager" sizes="(min-width: 900px) 40vw, 100vw" className={`smp-cover${index === scene ? " is-on" : ""}`} />)}</div>
          </div>
        </section>
        <section className="merp-letter">
          <h2 data-rv="">Get the monthly letter.</h2>
          <p data-rv="">One email, five photos, and the floor we have reached. Buyers get it anyway. You can have it while you decide.</p>
          <Link href={to("contact")} className="mer-button">Put me on the list</Link>
        </section>
      </main>
    </MeridianFrame>
  );
}

const TRIPS = [
  { name: "Parliament", minutes: 8, image: "1765153743359-cfd5b64b2b64" },
  { name: "Borella", minutes: 14, image: "1765153743373-488f6107948d" },
  { name: "Town Hall", minutes: 20, image: "1791530431675-c66814a74820" },
  { name: "Galle Face", minutes: 28, image: "1791530431242-4e985c503bd1" },
  { name: "The airport", minutes: 45, image: "1780913363783-59bb4357e277" },
] as const;

function CityPage() {
  const [active, setActive] = useState(3);
  return (
    <MeridianFrame>
      <main className="merp-city">
        {TRIPS.map((trip, index) => <Image key={trip.name} src={photo(trip.image, 2200)} alt="" fill priority={index === 3} loading={index === 3 ? undefined : "eager"} sizes="100vw" className={`smp-cover${index === active ? " is-on" : ""}`} />)}
        <h1>From the front door</h1>
        <ul>
          {TRIPS.map((trip, index) => (
            <li key={trip.name}><button type="button" aria-pressed={index === active} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}><span>{trip.name}</span><strong>{trip.minutes}<small> min</small></strong></button></li>
          ))}
        </ul>
        <p>Driving times outside rush hour. At eight in the morning, add a podcast.</p>
      </main>
    </MeridianFrame>
  );
}

function ContactPage() {
  return (
    <MeridianFrame>
      <main className="merp-contact">
        <Image src={photo("1791530431445-26ae351a150b", 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
        <div>
          <h1>Come up and look.</h1>
          <p>Viewings run from ten in the morning until eight at night. Come at six if you can, and see the lights go on.</p>
          <p>Living abroad? We will walk around with a camera and stay on the call as long as you like.</p>
        </div>
        <div className="merp-contact-card" id="enquire"><SampleEnquiryForm interests={HOMES.map((home) => home.name)} /></div>
      </main>
    </MeridianFrame>
  );
}

export function MeridianPage({ page }: { page: SamplePageId<"meridian"> }) {
  switch (page) {
    case "homes": return <HomesPage />;
    case "studio": return <HomePage id="studio" />;
    case "two-bedroom": return <HomePage id="two" />;
    case "penthouse": return <HomePage id="penthouse" />;
    case "building": return <BuildingPage />;
    case "progress": return <ProgressPage />;
    case "city": return <CityPage />;
    case "contact": return <ContactPage />;
  }
}
