"use client";

import Image from "next/image";
import { useState } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell, useScrollScene } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./highgrove.css";

const LINKS = [["#hill", "The hill"], ["#estate", "The estate"], ["#pool", "The pool"], ["#road", "The road up"]] as const;
const TOP = 1184;
const BOTTOM = 942;
const STEPS = 60;

const TYPES = {
  ridge: { name: "Ridge Villa", facts: "3 bedrooms, 2,100 sq ft", rooms: PLANS.ridge, text: "Along the top of the hill, on one level, with the terrace looking straight down the rows." },
  tea: { name: "Tea House", facts: "3 bedrooms, 1,750 sq ft", rooms: PLANS.teaHouse, text: "In the middle of the tea. The veranda is the main room, and the rest of the house knows it." },
  valley: { name: "Valley Villa", facts: "4 bedrooms and a study, 3,200 sq ft", rooms: PLANS.valley, text: "The largest, with a pool whose far edge disappears into the valley." },
} as const;

// Eight villas along the slope: x and y sit on the drawn hillside below.
const VILLAS = [
  { x: 214, y: 118, height: 1168, type: "ridge" }, { x: 316, y: 132, height: 1151, type: "ridge" },
  { x: 438, y: 186, height: 1112, type: "tea" }, { x: 540, y: 236, height: 1078, type: "tea" },
  { x: 640, y: 280, height: 1049, type: "tea" }, { x: 748, y: 318, height: 1021, type: "valley" },
  { x: 862, y: 352, height: 996, type: "valley" }, { x: 984, y: 380, height: 973, type: "valley" },
] as const;

const ROAD = [["Kandy", "Start here"], ["Gampola", "Fuel, fruit, last big shops"], ["Pussellawa", "The road starts to climb"], ["Highgrove", "Windows down, engine off"]] as const;

/** The small height marker at the side: the page starts on the ridge and walks down to the valley. */
function Altitude() {
  const { ref, scene } = useScrollScene<HTMLDivElement>(STEPS);
  return (
    <div ref={ref} className="hig-altitude" aria-hidden="true">
      <p><span>{Math.round(TOP - ((TOP - BOTTOM) * scene) / (STEPS - 1))} m</span></p>
    </div>
  );
}

function Hill({ picked, onPick }: { picked: number; onPick: (index: number) => void }) {
  const villa = VILLAS[picked];
  const type = TYPES[villa.type];
  return (
    <section className="hig-hill" id="hill">
      <h2 data-rv="">Eight villas, placed by the slope.</h2>
      <div className="hig-hill-scroll">
        <svg viewBox="0 0 1200 470" aria-label="A cut through the hill showing where the eight villas stand">
          <path d="M0 210C110 130 170 104 250 106S390 150 470 196 640 276 770 320 980 380 1200 402V470H0Z" className="hig-hill-ground" />
          {[34, 68, 102, 136].map((drop) => <path key={drop} d="M0 210C110 130 170 104 250 106S390 150 470 196 640 276 770 320 980 380 1200 402" transform={`translate(0 ${drop})`} className="hig-hill-row" />)}
          <path d={`M${villa.x + 34} ${villa.y - 24}H1200`} className="hig-hill-level" />
          <text x="1194" y={villa.y - 34} textAnchor="end" className="hig-hill-height">{villa.height} m</text>
          {VILLAS.map((item, index) => (
            <g
              key={item.x}
              role="button"
              tabIndex={0}
              aria-label={`Villa ${index + 1}, ${item.height} metres`}
              aria-pressed={index === picked}
              className="hig-house"
              onClick={() => onPick(index)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onPick(index);
              }}
            >
              <rect x={item.x - 42} y={item.y - 74} width="84" height="92" fill="transparent" />
              <path d={`M${item.x - 34} ${item.y - 22}L${item.x} ${item.y - 44}L${item.x + 34} ${item.y - 22}Z`} />
              <rect x={item.x - 25} y={item.y - 22} width="50" height="25" />
              <text x={item.x} y={item.y - 53} textAnchor="middle">{index + 1}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="hig-hill-card" aria-live="polite">
        <div>
          <h3>{type.name}</h3>
          <p>Villa {picked + 1}, at {villa.height} metres. {type.facts}.</p>
          <p>{type.text}</p>
          <a href="#enquire">Ask about villa {picked + 1}</a>
        </div>
        <PlanDrawing key={type.name} rooms={type.rooms} label={`Main floor plan of the ${type.name}`} />
      </div>
    </section>
  );
}

export function HighgroveSite({ embedded = false }: { embedded?: boolean }) {
  const [picked, setPicked] = useState(3);
  const [asked, setAsked] = useState(false);
  return (
    <SampleShell theme={SAMPLE_THEMES.highgrove} embedded={embedded}>
      <SampleHeader brand="Highgrove" label="Highgrove Estate" links={LINKS} cta="Come and stay" />
      <Altitude />
      <main>
        <section className="hig-hero" data-track="">
          <Image src={photo("1775479788431-7801d72f6f5e", 2400)} alt="A single tree on a tea-covered hill above a misty reservoir" fill priority sizes="100vw" className="smp-cover" />
          <div className="hig-mist" aria-hidden="true" />
          <h1>Above the mist, among the tea.</h1>
          <p>Eight villas on a working estate in Pussellawa.</p>
        </section>

        <section className="hig-letter">
          <p data-rv="">The mornings start white. By seven the first rows appear, then the pluckers, then the far side of the valley. You will have made tea by then, probably from the leaves you can see.</p>
        </section>

        <Hill picked={picked} onPick={(index) => { setPicked(index); setAsked(true); }} />

        <section className="hig-estate" id="estate">
          <figure className="is-tall" data-rv=""><div><Image src={photo("1586193804147-64d5c02ef9c1")} alt="Tea rows running down to a dark mountain" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div><figcaption>The upper field, before rain</figcaption></figure>
          <div className="hig-estate-copy" data-rv="">
            <h2>The tea was here first. It stays.</h2>
            <p>The estate keeps plucking, all year. Owners get a walking path through the rows, a share of the season&apos;s tea, and neighbours who know the weather.</p>
            <p>For the house: spring water, a fireplace in every living room, a caretaker who lives on the hill, and backup power for the stormy weeks.</p>
          </div>
          <figure data-rv=""><div><Image src={photo("1564889054706-1d6953ba63c8")} alt="Wooden chairs on a deck facing a green hill" fill sizes="(min-width: 900px) 40vw, 100vw" className="smp-cover" /></div><figcaption>The deck outside villa 4</figcaption></figure>
        </section>

        <section className="hig-pool" id="pool" data-track="">
          <Image src={photo("1756244866467-f4682840070c", 2400)} alt="A long pool that ends in the valley" fill sizes="100vw" className="smp-cover" />
          <h2>The pool ends where the valley begins.</h2>
        </section>

        <section className="hig-road" id="road">
          <h2 data-rv="">The road up is half the reason.</h2>
          <ol>{ROAD.map(([place, note]) => <li key={place} data-rv=""><strong>{place}</strong><span>{note}</span></li>)}</ol>
          <div className="hig-road-photo" data-rv=""><Image src={photo("1544015759-237f87d55ef3", 2200)} alt="A red road curling through green tea hills" fill sizes="100vw" className="smp-cover" /></div>
        </section>

        <section className="hig-enquire" id="enquire">
          <div>
            <h2>Come up for a weekend.</h2>
            <p>Walk the slope, see the light, choose your height. Leave a number from any country and we will call you back.</p>
          </div>
          <SampleEnquiryForm interests={Object.values(TYPES).map((type) => type.name)} chosen={asked ? `villa ${picked + 1}` : undefined} />
        </section>
      </main>
      <footer className="hig-footer"><p>{SAMPLE_NOTE}</p></footer>
    </SampleShell>
  );
}
