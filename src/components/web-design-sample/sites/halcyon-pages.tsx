"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PlanWalk } from "../plan-walk";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { photo } from "../sample-themes";
import { PLANTING, PLOTS, SitePlan, VILLAS, type Plot, type VillaId } from "./halcyon-data";
import { HalcyonFrame } from "./halcyon-frame";
import "./halcyon-pages.css";

const to = (page: SamplePageId<"halcyon">) => samplePath("halcyon", page);
const plotsOf = (villa: VillaId) => PLOTS.filter((plot) => plot.villa === villa);
const openPlots = (villa: VillaId) => plotsOf(villa).filter((plot) => !plot.reserved);

const MORE = {
  garden: {
    baths: "2", parking: "1 covered bay", outdoors: "Side garden, 60 ft long", hero: "1790276319469-e495208bfd45",
    line: "Every bedroom wakes up to green.",
    photos: [["1617228133035-2347f159e755", "The living room, open on the garden side"], ["1717497043540-d45bf85e5d38", "Main bathroom, with room for a plant or two"]],
    day: "The garden runs the whole length of the house, so there is no back room. Doors slide away from the living room, the dining table and all three bedrooms.",
  },
  terrace: {
    baths: "3", parking: "2 covered bays", outdoors: "Covered terrace, full width", hero: "1762117360817-95a0c71a405e",
    line: "Dinner is outside most of the year.",
    photos: [["1749433157410-357a3311e921", "The terrace, with a kitchen one step away"], ["1760067538299-3f58e7a99fc5", "Living room under a timber ceiling"]],
    day: "A deep roof keeps the terrace dry in the monsoon and shaded at two in the afternoon. The kitchen opens straight onto it, so nobody carries plates through the house.",
  },
  pool: {
    baths: "4", parking: "2 covered bays", outdoors: "Private pool and pool terrace", hero: "1721989518229-3e84837fc398",
    line: "The water is the middle of the house.",
    photos: [["1755533071352-5da579a30876", "The two-storey living room"], ["1538430224529-7eceed6ab252", "Main bathroom, opening onto a planted court"]],
    day: "Living room on one side, bedrooms on the other, pool between them. From the kitchen you can see who is swimming and who is only pretending to read.",
  },
} as const;

function VillasPage() {
  const rows = [
    ["Bedrooms", (id: VillaId) => VILLAS.find((villa) => villa.id === id)?.beds.replace(" bedrooms", "")],
    ["Bathrooms", (id: VillaId) => MORE[id].baths],
    ["Inside", (id: VillaId) => VILLAS.find((villa) => villa.id === id)?.size],
    ["Outside", (id: VillaId) => MORE[id].outdoors],
    ["Parking", (id: VillaId) => MORE[id].parking],
    ["Available now", (id: VillaId) => `${openPlots(id).length} of ${plotsOf(id).length}`],
  ] as const;
  return (
    <HalcyonFrame solid>
      <main>
        <section className="halp-windows">
          <h1>Three villas under the same trees.</h1>
          <div>
            {VILLAS.map((villa) => (
              <Link key={villa.id} href={to(villa.slug)}>
                <span className="halp-window"><Image src={photo(villa.image, 1100)} alt="" fill priority sizes="(min-width: 900px) 33vw, 80vw" className="smp-cover" /></span>
                <strong>{villa.name}</strong>
                <span>{MORE[villa.id].line}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="halp-compare">
          <h2 data-rv="">Side by side.</h2>
          <div className="halp-compare-scroll" data-rv="">
            <table>
              <thead><tr><td />{VILLAS.map((villa) => <th key={villa.id} scope="col">{villa.name}</th>)}</tr></thead>
              <tbody>
                {rows.map(([name, value]) => <tr key={name}><th scope="row">{name}</th>{VILLAS.map((villa) => <td key={villa.id}>{value(villa.id)}</td>)}</tr>)}
                <tr><th scope="row"><span className="smp-sr">Page</span></th>{VILLAS.map((villa) => <td key={villa.id}><Link href={to(villa.slug)} className="hal-more">Walk through it</Link></td>)}</tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="halp-band">
          <h2>Know which one you want? Pick the trees next.</h2>
          <Link href={to("availability")} className="hal-button">See the open plots</Link>
        </section>
      </main>
    </HalcyonFrame>
  );
}

function VillaPage({ id }: { id: VillaId }) {
  const index = VILLAS.findIndex((villa) => villa.id === id);
  const villa = VILLAS[index];
  const next = VILLAS[(index + 1) % VILLAS.length];
  const more = MORE[id];
  const open = openPlots(id);
  return (
    <HalcyonFrame>
      <main>
        <section className="halp-hero" data-track="">
          <Image src={photo(more.hero, 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
          <h1>{villa.name}</h1>
        </section>
        <section className="halp-intro">
          <p className="halp-lead" data-rv="">{more.line}</p>
          <div data-rv="">
            <p>{more.day}</p>
            <dl>
              <div><dt>Inside</dt><dd>{villa.beds}, {villa.size}</dd></div>
              <div><dt>Bathrooms</dt><dd>{more.baths}</dd></div>
              <div><dt>Outside</dt><dd>{more.outdoors}</dd></div>
              <div><dt>Parking</dt><dd>{more.parking}</dd></div>
              <div><dt>Price</dt><dd>On request</dd></div>
            </dl>
          </div>
        </section>
        <section className="halp-walk">
          <h2 data-rv="">Walk through it.</h2>
          <PlanWalk rooms={villa.rooms} sqft={villa.sqft} label={`Floor plan of the ${villa.name}`} />
        </section>
        <section className="halp-pair">
          {more.photos.map(([image, caption]) => (
            <figure key={image} data-rv=""><div><Image src={photo(image)} alt="" fill sizes="(min-width: 900px) 55vw, 100vw" className="smp-cover" /></div><figcaption>{caption}</figcaption></figure>
          ))}
        </section>
        <section className="halp-open">
          <h2 data-rv="">{open.length} of {plotsOf(id).length} are still open.</h2>
          <ul>{open.map((plot) => <li key={plot.number}><Link href={askPath("halcyon", `plot ${plot.number}, ${villa.name}`)} aria-label={`Ask about plot ${plot.number}`}>{plot.number}</Link></li>)}</ul>
          <p>Pick a plot number to ask about it, or <Link href={to("availability")} className="hal-more">see where each one is</Link>.</p>
        </section>
        <Link href={to(next.slug)} className="halp-next">
          <Image src={photo(MORE[next.id].hero, 2000)} alt="" fill sizes="100vw" className="smp-cover" />
          <span>Next</span><strong>{next.name}</strong>
        </Link>
      </main>
    </HalcyonFrame>
  );
}

function AvailabilityPage() {
  const [plot, setPlot] = useState<Plot>(PLOTS[26]);
  const [onlyOpen, setOnlyOpen] = useState(true);
  const open = PLOTS.filter((item) => !item.reserved).length;
  return (
    <HalcyonFrame>
      <main className="halp-availability">
        <h1 className="smp-sr">Availability</h1>
        <SitePlan title={`${open} plots are open.`} plot={plot} onPick={setPlot} />
        <section className="halp-list">
          <div className="halp-list-head">
            <h2>The full list</h2>
            <label><input type="checkbox" checked={onlyOpen} onChange={(event) => setOnlyOpen(event.target.checked)} /> Only show open plots</label>
          </div>
          <ul>
            {PLOTS.filter((item) => !onlyOpen || !item.reserved).map((item) => {
              const villa = VILLAS.find((entry) => entry.id === item.villa) ?? VILLAS[0];
              return (
                <li key={item.number} className={item.reserved ? "is-reserved" : undefined}>
                  <strong>{item.number}</strong>
                  <Link href={to(villa.slug)}>{villa.name}</Link>
                  <span>{villa.beds}</span><span>{villa.size}</span>
                  {item.reserved ? <span>Reserved</span> : <Link href={askPath("halcyon", `plot ${item.number}`)} className="hal-more">Ask about it</Link>}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </HalcyonFrame>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
// Which months each tree is worth looking at. An illustrative garden calendar.
const YEAR = [
  { tree: "Araliya", colour: "#fff6d5", months: [1, 2, 3, 4, 5, 6, 7, 8], note: "araliya on the paths" },
  { tree: "Na", colour: "#f6a5a0", months: [2, 3, 4], note: "na trees in pink new leaf" },
  { tree: "Mango", colour: "#f6d35b", months: [3, 4, 5, 6], note: "mangoes to pick" },
  { tree: "Jak", colour: "#a8cf6b", months: [4, 5, 6, 7], note: "jak fruit for the kitchen" },
  { tree: "Kumbuk", colour: "#9fd8d4", months: [8, 9, 10, 11, 0], note: "deep kumbuk shade by the water" },
] as const;

/** One slice of a ring on the garden year wheel. */
function slice(inner: number, outer: number, month: number) {
  const point = (radius: number, turn: number) => `${(300 + radius * Math.sin(turn)).toFixed(1)} ${(300 - radius * Math.cos(turn)).toFixed(1)}`;
  const from = ((month + 0.04) / 12) * Math.PI * 2;
  const until = ((month + 0.96) / 12) * Math.PI * 2;
  return `M${point(outer, from)}A${outer} ${outer} 0 0 1 ${point(outer, until)}L${point(inner, until)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`;
}

const INSIDE_GATE = [
  { name: "The 25-metre pool", text: "Long enough for real laps, with a shallow end that stays shallow.", image: "1721989519334-40923a0ee1c0" },
  { name: "The long path", text: "Eight hundred metres around the edge, lit low at night.", image: "1765421528551-2bdcce4ddade" },
  { name: "The clubhouse", text: "A gym, a big table for birthdays and a kitchen residents can book.", image: "1741288341357-21d0b8c8d247" },
] as const;

function GardenPage() {
  const [month, setMonth] = useState(3);
  const now = YEAR.filter((item) => (item.months as readonly number[]).includes(month));
  return (
    <HalcyonFrame>
      <main>
        <section className="halp-hero" data-track="">
          <Image src={photo("1750762286053-28632f48e717", 2400)} alt="Stepping stones across a lawn between tall palms" fill priority sizes="100vw" className="smp-cover" />
          <h1>The garden</h1>
        </section>
        <section className="halp-year">
          <div>
            <h2>In {MONTHS[month]}</h2>
            <p aria-live="polite">{now.length ? `You will find ${now.map((item) => item.note).join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "The garden rests and the lawns take over."}</p>
            <dl>{PLANTING.map(([tree, place]) => <div key={tree}><dt>{tree}</dt><dd>{place}</dd></div>)}</dl>
          </div>
          <svg viewBox="0 0 600 600" aria-label="The garden year. Choose a month.">
            {YEAR.map((item, ring) => MONTHS.map((name, index) => {
              const on = (item.months as readonly number[]).includes(index);
              return <path key={`${item.tree}-${name}`} d={slice(92 + ring * 32, 120 + ring * 32, index)} fill={on ? item.colour : "#2a5a3c"} opacity={index === month || !on ? 1 : 0.55} />;
            }))}
            {MONTHS.map((name, index) => {
              const turn = ((index + 0.5) / 12) * Math.PI * 2;
              return (
                <g key={name} role="button" tabIndex={0} aria-label={name} aria-pressed={index === month} className="halp-month" onClick={() => setMonth(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setMonth(index)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    setMonth(index);
                  }}>
                  <path d={slice(88, 288, index)} />
                  <text x={(300 + 270 * Math.sin(turn)).toFixed(1)} y={(305 - 270 * Math.cos(turn)).toFixed(1)} textAnchor="middle">{name.slice(0, 3)}</text>
                </g>
              );
            })}
            {YEAR.map((item, ring) => <text key={item.tree} x="300" y={262 + ring * 21} textAnchor="middle" fill={item.colour}>{item.tree}</text>)}
          </svg>
        </section>
        <section className="halp-gate">
          <h2 data-rv="">Also inside the gate.</h2>
          {INSIDE_GATE.map((item) => (
            <article key={item.name} data-rv="">
              <div><Image src={photo(item.image)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /></div>
              <h3>{item.name}</h3><p>{item.text}</p>
            </article>
          ))}
        </section>
      </main>
    </HalcyonFrame>
  );
}

const PLACES = [
  { name: "Wetland park", minutes: 5, x: 640, y: 180, route: "M430 330C500 300 560 240 640 180", text: "Boardwalks, herons, and the coolest hour of the morning." },
  { name: "International school", minutes: 8, x: 250, y: 160, route: "M430 330C400 260 330 200 250 160", text: "Close enough that a forgotten lunch box is not a crisis." },
  { name: "Shopping mall", minutes: 10, x: 180, y: 380, route: "M430 330C360 350 260 390 180 380", text: "Supermarket, cinema and a food court that opens late." },
  { name: "Private hospital", minutes: 12, x: 330, y: 540, route: "M430 330C440 420 390 480 330 540", text: "Open all night, with a children's ward." },
  { name: "Expressway", minutes: 15, x: 760, y: 480, route: "M430 330C540 360 660 400 760 480", text: "From here the airport and the south coast are both one road." },
] as const;

function LocationPage() {
  const [active, setActive] = useState(0);
  return (
    <HalcyonFrame solid>
      <main>
        <section className="halp-map">
          <div>
            <h1>Close to town, but you would not know.</h1>
            <ol>
              {PLACES.map((place, index) => (
                <li key={place.name}>
                  <button type="button" aria-pressed={index === active} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}>
                    <strong>{place.minutes}</strong><span>{place.name}</span>
                    <small>{place.text}</small>
                  </button>
                </li>
              ))}
            </ol>
            <p>Minutes by car outside rush hour. Colombo itself is ten minutes further.</p>
          </div>
          <svg viewBox="0 0 860 660" role="img" aria-label="Drawn map of the area around Halcyon Residences">
            <rect width="860" height="660" fill="#cfdec3" />
            <path d="M560 0C520 90 600 130 580 210S700 300 860 250V0Z" fill="#a9c99b" />
            <path d="M610 60c60-30 110 10 100 60s60 70 120 50" fill="none" stroke="#8fd0cf" strokeWidth="34" strokeLinecap="round" />
            <path d="M0 560C120 500 200 590 330 610S520 560 600 660H0Z" fill="#b9d3aa" />
            {["M0 250C180 300 300 320 430 330S700 400 860 520", "M250 0C250 120 330 250 430 330S430 560 360 660", "M0 400C140 380 260 400 430 330S640 160 660 0", "M120 0C80 200 160 420 90 660"].map((road) => <path key={road} d={road} className="halp-road" />)}
            <path key={active} d={PLACES[active].route} pathLength={1} className="halp-route" />
            {PLACES.map((place, index) => (
              <g key={place.name} className={index === active ? "halp-pin is-on" : "halp-pin"} onClick={() => setActive(index)}>
                <circle cx={place.x} cy={place.y} r="15" /><text x={place.x} y={place.y - 26} textAnchor="middle">{place.name}</text>
              </g>
            ))}
            <path d="M400 352v-34a30 30 0 0 1 60 0v34Z" className="halp-home" /><text x="430" y="378" textAnchor="middle" className="halp-home-text">Halcyon</text>
          </svg>
        </section>
        <section className="halp-band">
          <h2>Drive it yourself, at the time you would leave for work.</h2>
          <Link href={to("contact")} className="hal-button">Arrange a visit</Link>
        </section>
      </main>
    </HalcyonFrame>
  );
}

const VISIT = [["Walk", "Forty minutes around the garden, at your pace. Flat shoes help."], ["Look inside", "The show villa is furnished and open. Sit down, open the cupboards."], ["Think", "We send the plans and the price of the plot you liked. Then we leave you to it."]] as const;

function ContactPage() {
  return (
    <HalcyonFrame solid>
      <main className="halp-contact">
        <section>
          <h1>Come for a walk under the trees.</h1>
          <div id="enquire"><SampleEnquiryForm interests={VILLAS.map((villa) => villa.name)} /></div>
        </section>
        <section className="halp-visit">
          <h2>What a visit is like.</h2>
          <ol>{VISIT.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
          <p>The gate is open every day from nine to six. Living abroad? Ask for a video walk in the message box, and tell us your time zone.</p>
        </section>
      </main>
    </HalcyonFrame>
  );
}

export function HalcyonPage({ page }: { page: SamplePageId<"halcyon"> }) {
  switch (page) {
    case "villas": return <VillasPage />;
    case "garden-villa": return <VillaPage id="garden" />;
    case "terrace-villa": return <VillaPage id="terrace" />;
    case "pool-villa": return <VillaPage id="pool" />;
    case "availability": return <AvailabilityPage />;
    case "garden": return <GardenPage />;
    case "location": return <LocationPage />;
    case "contact": return <ContactPage />;
  }
}
