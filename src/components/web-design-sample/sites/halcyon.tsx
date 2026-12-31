"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./halcyon.css";

const LINKS = [["#plan", "Site plan"], ["#villas", "Villas"], ["#garden", "The garden"], ["#location", "Location"]] as const;

const STATEMENT = "We drew the trees first, then the paths between them. Only then, where the shade allowed, did we draw thirty-two homes.";

const VILLAS = [
  { id: "garden", name: "Garden Villa", beds: "3 bedrooms", size: "1,850 sq ft", rooms: PLANS.gardenVilla, image: "1766603636671-484c4911a84b", text: "One storey of living space with a garden along its whole side. Every bedroom wakes up to green." },
  { id: "terrace", name: "Terrace Villa", beds: "4 bedrooms", size: "2,420 sq ft", rooms: PLANS.terraceVilla, image: "1760067538559-49b2bfb5f42a", text: "A covered terrace runs the full width of the house, so dinner moves outside for most of the year." },
  { id: "pool", name: "Pool Villa", beds: "4 bedrooms and a study", size: "3,050 sq ft", rooms: PLANS.poolVilla, image: "1760067537639-0fb475c87657", text: "The living room is two floors high and opens straight onto your own pool. Six only, around the central garden." },
] as const;
type VillaId = (typeof VILLAS)[number]["id"];

type Plot = { number: number; x: number; y: number; w: number; h: number; villa: VillaId; reserved: boolean };
const RESERVED = [2, 3, 7, 11, 12, 16, 19, 24, 25, 28, 31];

// Thirty-two plots: a row along the top and bottom, four on each side, and six around the central garden.
const PLOTS: Plot[] = [
  ...Array.from({ length: 9 }, (_, i) => ({ x: 140 + i * 80, y: 40, w: 77, h: 88, villa: "terrace" as VillaId })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: 875, y: 170 + i * 71, w: 88, h: 68, villa: "garden" as VillaId })),
  ...Array.from({ length: 9 }, (_, i) => ({ x: 780 - i * 80, y: 492, w: 77, h: 88, villa: "garden" as VillaId })),
  ...Array.from({ length: 4 }, (_, i) => ({ x: 37, y: 383 - i * 71, w: 88, h: 68, villa: "garden" as VillaId })),
  ...Array.from({ length: 3 }, (_, i) => ({ x: 172, y: 178 + i * 89, w: 88, h: 86, villa: "pool" as VillaId })),
  ...Array.from({ length: 3 }, (_, i) => ({ x: 740, y: 178 + i * 89, w: 88, h: 86, villa: "pool" as VillaId })),
].map((plot, index) => ({ ...plot, number: index + 1, reserved: RESERVED.includes(index + 1) }));

const TREES = [[300, 196, 20], [336, 240, 14], [308, 300, 24], [330, 372, 18], [300, 424, 15], [384, 196, 15], [452, 188, 11], [560, 196, 18], [620, 184, 13], [690, 206, 20], [700, 276, 14], [676, 334, 22], [704, 408, 18], [630, 428, 13], [556, 432, 19], [470, 430, 14], [396, 424, 20], [22, 60, 24], [70, 100, 16], [74, 40, 13], [930, 62, 22], [972, 118, 15], [890, 106, 11], [40, 520, 21], [92, 566, 15], [934, 530, 22], [976, 584, 13], [884, 574, 11]] as const;

const GALLERY = [
  { id: "1790276319469-e495208bfd45", wide: true, caption: "Dining room, Garden Villa" },
  { id: "1760067537620-6aaab015fba5", wide: false, caption: "Courtyard side of the living room" },
  { id: "1786654026766-8c6422fcbb84", wide: false, caption: "Stepping stones to the terrace" },
  { id: "1762117360871-f11fbad00ee1", wide: true, caption: "Outdoor kitchen, Pool Villa" },
  { id: "1762117360817-95a0c71a405e", wide: true, caption: "Evening light, Terrace Villa" },
] as const;

const PLANTING = [
  ["Araliya", "at every front door"], ["Na", "along the entrance road"], ["Kumbuk", "beside the water garden"],
  ["Mango", "one in every back garden"], ["Jak", "kept where we found them"], ["Bamboo", "between you and next door"],
] as const;

const NEARBY = [["Wetland park", "5"], ["International school", "8"], ["Shopping mall", "10"], ["Private hospital", "12"], ["Expressway", "15"]] as const;

function SitePlan({ plot, onPick }: { plot: Plot; onPick: (plot: Plot) => void }) {
  const [filter, setFilter] = useState<VillaId | null>(null);
  const villa = VILLAS.find((item) => item.id === plot.villa) ?? VILLAS[0];
  return (
    <section className="hal-plan" id="plan">
      <div className="hal-plan-head" data-rv="">
        <h2>Choose your place in the garden.</h2>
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
          <a href="#enquire" className="hal-button">{plot.reserved ? "Join the waiting list" : `Ask about plot ${plot.number}`}</a>
        </div>
      </div>
    </section>
  );
}

function Villas() {
  const [open, setOpen] = useState<VillaId>("garden");
  return (
    <section className="hal-villas" id="villas">
      <h2 data-rv="">Three villas, each built around its own patch of outdoors.</h2>
      {VILLAS.map((villa) => (
        <article key={villa.id} className={`hal-villa${open === villa.id ? " is-open" : ""}`}>
          <h3>
            <button type="button" aria-expanded={open === villa.id} onClick={() => setOpen(villa.id)}>
              <span>{villa.name}</span>
              <small>{villa.beds}</small>
              <small>{villa.size}</small>
            </button>
          </h3>
          <div className="hal-villa-fold">
            <div className="hal-villa-inner" inert={open !== villa.id}>
              <div className="hal-villa-photo"><Image src={photo(villa.image)} alt="" fill sizes="(min-width: 900px) 45vw, 100vw" className="smp-cover" /></div>
              <div className="hal-villa-detail">
                <PlanDrawing rooms={villa.rooms} label={`Floor plan of the ${villa.name}`} />
                <p>{villa.text}</p>
                <p className="hal-villa-foot"><span>Price on request</span><a href="#enquire" className="smp-link">Send me this plan</a></p>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

export function HalcyonSite({ embedded = false }: { embedded?: boolean }) {
  const [plot, setPlot] = useState<Plot>(PLOTS[26]);
  const [picked, setPicked] = useState(false);
  const words = STATEMENT.split(" ");
  return (
    <SampleShell theme={SAMPLE_THEMES.halcyon} embedded={embedded}>
      <SampleHeader brand="Halcyon" label="Halcyon Residences" links={LINKS} cta="Arrange a visit" />
      <main>
        <section className="hal-hero" data-track="">
          <div className="hal-hero-pin">
            <div className="hal-hero-frame">
              <Image src={photo("1776762893034-c437e452f1be", 2400)} alt="A villa seen across a lawn, framed by old trees" fill priority sizes="100vw" className="smp-cover" />
            </div>
            <div className="hal-hero-copy">
              <h1>Live in the garden, ten minutes from Colombo.</h1>
              <p>Thirty-two villas under mature trees in Battaramulla, with a pool, a clubhouse and one quiet gate.</p>
              <div className="hal-hero-actions">
                <a href="#plan" className="hal-button">See what is available</a>
                <a href="#enquire" className="hal-hero-link">Get the brochure</a>
              </div>
            </div>
          </div>
        </section>

        <section className="hal-statement" data-track="">
          <p style={{ "--n": words.length } as CSSProperties}>
            {words.map((word, index) => <span key={index} style={{ "--i": index } as CSSProperties}>{word} </span>)}
          </p>
        </section>

        <SitePlan plot={plot} onPick={(next) => { setPlot(next); setPicked(true); }} />
        <Villas />

        <section className="hal-strip" aria-label="Photo gallery" tabIndex={0}>
          {GALLERY.map((item) => (
            <figure key={item.id} className={item.wide ? "is-wide" : undefined}>
              <div><Image src={photo(item.id)} alt="" fill sizes="(min-width: 900px) 55vw, 85vw" className="smp-cover" /></div>
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </section>

        <section className="hal-garden" id="garden">
          <div className="hal-garden-photo"><Image src={photo("1586964272329-606304ad0436", 1800)} alt="White araliya flowers after rain" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div>
          <div className="hal-garden-copy">
            <h2 data-rv="">What grows here.</h2>
            <dl>
              {PLANTING.map(([tree, place]) => <div key={tree} data-rv=""><dt>{tree}</dt><dd>{place}</dd></div>)}
            </dl>
            <p data-rv="">Also inside the gate: a 25-metre pool, a clubhouse with a gym, a children&apos;s lawn, EV charging at every villa and security day and night.</p>
          </div>
        </section>

        <section className="hal-location" id="location">
          <h2 data-rv="">Minutes from everything, by car.</h2>
          <ol>
            {NEARBY.map(([place, minutes]) => <li key={place} data-rv="" style={{ "--m": minutes } as CSSProperties}><strong>{minutes}</strong><span>{place}</span></li>)}
          </ol>
        </section>

        <section className="hal-enquire" id="enquire">
          <div>
            <h2>Come for a walk under the trees.</h2>
            <p>Leave your number and we will call to arrange a visit. Living abroad? Choose your country code and we will show you around by video.</p>
          </div>
          <SampleEnquiryForm interests={VILLAS.map((villa) => villa.name)} chosen={picked ? `plot ${plot.number}` : undefined} />
        </section>
      </main>
      <footer className="hal-footer">
        <p className="hal-wordmark" aria-hidden="true">Halcyon</p>
        <p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
