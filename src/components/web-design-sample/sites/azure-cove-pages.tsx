"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { PlanWalk } from "../plan-walk";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { photo } from "../sample-themes";
import { MONTHS, VILLAS } from "./azure-cove-data";
import { AzureCoveFrame } from "./azure-cove-frame";
import "./azure-cove-pages.css";

const to = (page: SamplePageId<"azure-cove">) => samplePath("azure-cove", page);
type VillaSlug = (typeof VILLAS)[number]["slug"];

const MORE = {
  "reef-suite": {
    steps: 40, count: "Two of these", hero: "1609602126247-4ab7188b4aa1", line: ["Open the doors.", "That is the whole plan."], left: "1 of 2",
    text: "The bed faces the water and so does the bath. There is a small kitchen for breakfast, and the shared one by the pool for everything else.",
    photos: [["1661069543192-98a5a598ae9e", "Outdoor shower, on the way in from the beach"], ["1779942578833-5f00dc79d6d1", "The bath, with company"]],
  },
  "horizon-villa": {
    steps: 32, count: "Three of these", hero: "1784730369100-25169d568fdb", line: ["Two bedrooms.", "Nobody gets the bad one."], left: "2 of 3",
    text: "Both bedrooms open onto the same deck and both have their own bathroom, so friends can come for a week and still be friends.",
    photos: [["1791535769109-e828861f0d50", "Plunge pool, off the main bathroom"], ["1779903726785-7cf25bed78f7", "Dining table, sea on two sides"]],
  },
  "tidewater-villa": {
    steps: 22, count: "Only one", hero: "1790276319687-504122852b32", line: ["Twenty-two steps", "from bed to sea."], left: "1 of 1",
    text: "The deck is as wide as the house. Three bedrooms, and a dining table long enough for the cousins who always arrive on the second day.",
    photos: [["1630404916223-9ffb5b5d51e2", "The living room at midday"], ["1758561087076-e647b2e2485a", "Lunch, still going at four"]],
  },
} as const satisfies Record<VillaSlug, unknown>;

/** The beach cut through from the side: how many steps each villa is from the water. */
function Shore() {
  return (
    <div className="azup-shore-scroll">
      <svg viewBox="0 0 1200 380" role="img" aria-label="The Tidewater Villa is 22 steps from the water, the Horizon Villas 32 and the Reef Suites 40">
        <g className="azup-wave"><path d="M-160 262q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0V380H-160Z" fill="#8fd0da" /></g>
        <g className="azup-wave is-slow"><path d="M-240 290q50-20 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V380H-240Z" fill="#3f97a8" /></g>
        <path d="M340 380C430 330 470 262 570 236S800 204 960 197 1120 191 1200 188V380Z" fill="#f3dcb2" />
        {[...VILLAS].reverse().map((villa, index) => {
          const x = 640 + index * 195;
          const y = 213 - index * 9;
          return (
            <Link key={villa.slug} href={to(villa.slug)} className="azup-hut">
              <path d={`M${x - 58} ${y - 62}L${x} ${y - 104}L${x + 58} ${y - 62}Z`} /><rect x={x - 44} y={y - 62} width="88" height="62" /><rect x={x - 32} y={y - 50} width="64" height="50" className="azup-hut-glass" />
              <path d={`M${x - 60} ${y + 34 + index * 32}H436`} className="azup-measure" />
              <text x={x - 50} y={y + 40 + index * 32}>{MORE[villa.slug].steps} steps</text>
              <text x={x} y={y - 118} textAnchor="middle">{villa.name}</text>
            </Link>
          );
        })}
      </svg>
    </div>
  );
}

function VillasPage() {
  return (
    <AzureCoveFrame solid>
      <main>
        <section className="azup-shore">
          <h1>How close do you want to be <em>to the water?</em></h1>
          <Shore />
        </section>
        <section className="azup-rows">
          {VILLAS.map((villa) => (
            <Link key={villa.slug} href={to(villa.slug)} data-rv="">
              <span className="azup-row-photo"><Image src={photo(MORE[villa.slug].hero)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></span>
              <span className="azup-row-text"><strong>{villa.name}</strong><span>{villa.facts}</span><span>{MORE[villa.slug].count}. {MORE[villa.slug].left === "1 of 1" ? "Still available." : `${MORE[villa.slug].left} available.`}</span></span>
            </Link>
          ))}
        </section>
      </main>
    </AzureCoveFrame>
  );
}

function VillaPage({ slug }: { slug: VillaSlug }) {
  const index = VILLAS.findIndex((villa) => villa.slug === slug);
  const villa = VILLAS[index];
  const next = VILLAS[(index + 1) % VILLAS.length];
  const more = MORE[slug];
  return (
    <AzureCoveFrame>
      <main>
        <section className="azup-hero" data-track="">
          <Image src={photo(more.hero, 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
          <h1>{villa.name}</h1>
        </section>
        <section className="azup-about">
          <h2 data-rv="">{more.line[0]} <em>{more.line[1]}</em></h2>
          <div data-rv="">
            <p>{more.text}</p>
            <ul><li>{villa.facts}</li><li>{more.steps} steps to the water</li><li>{more.left === "1 of 1" ? "Still available" : `${more.left} available`}</li><li>Price on request</li></ul>
            <Link href={askPath("azure-cove", villa.name)} className="azu-button">Ask about this one</Link>
          </div>
        </section>
        <section className="azup-plan"><PlanWalk rooms={villa.rooms} sqft={villa.sqft} label={`Floor plan of the ${villa.name}`} /></section>
        <section className="azup-duo">
          {more.photos.map(([image, text]) => <figure key={image} data-rv=""><div><Image src={photo(image)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div><figcaption>{text}</figcaption></figure>)}
        </section>
        <Link href={to(next.slug)} className="azup-next"><span>Walk on to the</span><strong>{next.name}</strong></Link>
      </main>
    </AzureCoveFrame>
  );
}

const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const YEAR = [
  { months: [11, 0, 1, 2], title: "Whales before breakfast.", text: "Boats leave the harbour at half past six. The sea is flat, the snorkelling is good, and you will be back in time for lunch.", colour: "#bfe6ea" },
  { months: [3, 10], title: "Warm water, fewer people.", text: "Still calm most mornings, with a short shower in the afternoon that clears the beach for you.", colour: "#d8ecd0" },
  { months: [4, 5, 6, 7], title: "The sea shows off.", text: "Big waves and big skies. Swim in the pool, watch from the deck, and drive inland to the tea hills.", colour: "#f3c9a4" },
  { months: [8, 9], title: "The village has itself back.", text: "Tables are easy, the fish is cheap, and the light after rain is the best of the year.", colour: "#e8cfe0" },
] as const;
const YEAR_PHOTOS = ["1734279135115-6d8984e08206", "1649923113200-732d6fefbb6a", "1505238052661-c0cb4fc6e274", "1589534345827-e619f9b2dd2b"] as const;
const WALK = [["1621347385026-aac64a27e491", "Lunch", "Four tables over the rocks. Order what came in this morning."], ["1613693692851-204a395d0ec7", "Weligama", "Ten minutes away, with waves gentle enough to learn on."], ["1591351373936-3d5bf044b854", "Coconut Tree Hill", "Go at six in the morning. By seven everybody else has had the same idea."]] as const;

function LifePage() {
  const [month, setMonth] = useState(1);
  const season = Math.max(0, YEAR.findIndex((item) => (item.months as readonly number[]).includes(month)));
  const now = YEAR[season];
  return (
    <AzureCoveFrame solid>
      <main>
        <section className="azup-year" style={{ "--season": now.colour } as CSSProperties}>
          <div className="azup-year-photo">{YEAR_PHOTOS.map((image, index) => <Image key={image} src={photo(image, 1800)} alt="" fill loading="eager" sizes="(min-width: 900px) 55vw, 100vw" className={`smp-cover${index === season ? " is-on" : ""}`} />)}</div>
          <div className="azup-year-text">
            <h1>Here in <em>{FULL_MONTHS[month]}</em></h1>
            <div aria-live="polite"><h2>{now.title}</h2><p>{now.text}</p></div>
            <div className="azup-months" role="group" aria-label="Choose a month">{MONTHS.map((name, index) => <button key={name} type="button" aria-label={FULL_MONTHS[index]} aria-pressed={index === month} onClick={() => setMonth(index)}>{name}</button>)}</div>
          </div>
        </section>
        <section className="azup-walk">
          <h2 data-rv="">Things we send <em>every guest to do.</em></h2>
          {WALK.map(([image, title, text]) => <article key={image} data-rv=""><div><Image src={photo(image)} alt="" fill sizes="(min-width: 900px) 45vw, 100vw" className="smp-cover" /></div><h3>{title}</h3><p>{text}</p></article>)}
        </section>
      </main>
    </AzureCoveFrame>
  );
}

const CARE = [["Every week", "Windows open, taps run, sheets off the line and back on."], ["Every month", "Pool, garden, pump and air conditioning checked. You get photos."], ["Before you land", "Fridge filled from your list, lights on, somebody at the gate."], ["If guests stay", "Bookings, cleaning and the questions about the coffee machine are ours."]] as const;

function OwningPage() {
  const [mine, setMine] = useState(8);
  const [shared, setShared] = useState(20);
  const guests = Math.min(shared, 52 - mine);
  const rest = 52 - mine - guests;
  return (
    <AzureCoveFrame solid>
      <main>
        <section className="azup-own">
          <div>
            <h1>Fifty-two weeks. <em>How many are yours?</em></h1>
            <label><span>Weeks we are here</span><output>{mine}</output><input type="range" min={1} max={52} value={mine} onChange={(event) => setMine(Number(event.target.value))} /></label>
            <label><span>Weeks guests may stay</span><output>{guests}</output><input type="range" min={0} max={52 - mine} value={guests} onChange={(event) => setShared(Number(event.target.value))} /></label>
            <p aria-live="polite">{rest ? `The other ${rest} weeks the villa rests, and we look after it.` : "A full year. The villa will hardly notice you left."}</p>
          </div>
          <div className="azup-weeks" aria-hidden="true">{Array.from({ length: 52 }, (_, week) => <i key={week} className={week < mine ? "is-mine" : week < mine + guests ? "is-guest" : undefined} />)}</div>
        </section>
        <section className="azup-care">
          <h2 data-rv="">Somebody has the keys. <em>And uses them.</em></h2>
          <ol>{CARE.map(([when, what]) => <li key={when} data-rv=""><h3>{when}</h3><p>{what}</p></li>)}</ol>
        </section>
        <section className="azup-abroad">
          <Image src={photo("1790276319737-a22b1c378f9b", 2200)} alt="Steps from a pool terrace down to the sea" fill sizes="100vw" className="smp-cover" />
          <div><h2>Buying from another country?</h2><p>We can show you every room by video, send papers by courier, and work with the lawyer you choose in Sri Lanka.</p><Link href={to("contact")} className="azu-button">Talk to us</Link></div>
        </section>
      </main>
    </AzureCoveFrame>
  );
}

const SHOTS = [
  ["1784730369100-25169d568fdb", "The long veranda, before the heat", "wide"], ["1661069543192-98a5a598ae9e", "Outdoor shower", ""], ["1734279135115-6d8984e08206", "The bay from above", ""], ["1609602126247-4ab7188b4aa1", "Reef Suite, doors open", "wide"],
  ["1758561087076-e647b2e2485a", "The long table", ""], ["1591351373936-3d5bf044b854", "Coconut Tree Hill", ""], ["1790276318883-41b096e7d6cf", "The steps, at noon", ""], ["1779903726785-7cf25bed78f7", "Breakfast room", "wide"],
  ["1521811536712-c970687c97f5", "Waiting for a wave", ""], ["1791535769109-e828861f0d50", "Plunge pool", "wide"], ["1589534345827-e619f9b2dd2b", "Ten past six", "wide"],
] as const;

function GalleryPage() {
  const [shown, setShown] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const step = (by: number) => setShown((now) => (now + by + SHOTS.length) % SHOTS.length);
  return (
    <AzureCoveFrame solid>
      <main className="azup-gallery">
        <h1>Look around.</h1>
        <div>
          {SHOTS.map(([image, text, size], index) => (
            <button key={image} type="button" className={size ? "is-wide" : undefined} aria-label={`Open photo: ${text}`} onClick={() => { setShown(index); dialog.current?.showModal(); }}>
              <Image src={photo(image, 1400)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /><span>{text}</span>
            </button>
          ))}
        </div>
        <dialog ref={dialog} aria-label="Photo" onClick={(event) => event.target === event.currentTarget && dialog.current?.close()} onKeyDown={(event) => { if (event.key === "ArrowRight") step(1); if (event.key === "ArrowLeft") step(-1); }}>
          <div className="azup-big"><Image src={photo(SHOTS[shown][0], 2200)} alt={SHOTS[shown][1]} fill sizes="100vw" /></div>
          <p><button type="button" onClick={() => step(-1)}>Previous</button><span aria-live="polite">{SHOTS[shown][1]}</span><button type="button" onClick={() => step(1)}>Next</button><button type="button" onClick={() => dialog.current?.close()}>Close</button></p>
        </dialog>
      </main>
    </AzureCoveFrame>
  );
}

function ContactPage() {
  return (
    <AzureCoveFrame>
      <main className="azup-contact">
        <Image src={photo("1589534345827-e619f9b2dd2b", 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
        <div>
          <h1>Stay a night <em>before you decide.</em></h1>
          <p>Sleep in a Reef Suite, hear what the sea sounds like at two in the morning, then tell us. If you are abroad, we will plan it around your next trip home.</p>
        </div>
        <div className="azup-contact-card" id="enquire"><SampleEnquiryForm interests={VILLAS.map((villa) => villa.name)} /></div>
      </main>
    </AzureCoveFrame>
  );
}

export function AzureCovePage({ page }: { page: SamplePageId<"azure-cove"> }) {
  switch (page) {
    case "villas": return <VillasPage />;
    case "reef-suite":
    case "horizon-villa":
    case "tidewater-villa": return <VillaPage slug={page} />;
    case "life-here": return <LifePage />;
    case "owning": return <OwningPage />;
    case "gallery": return <GalleryPage />;
    case "contact": return <ContactPage />;
  }
}
