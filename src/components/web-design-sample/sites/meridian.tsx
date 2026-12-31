"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./meridian.css";

const FLOORS = 28;
const BUILT = 19;
const LINKS = [["#tower", "Choose a floor"], ["#homes", "Homes"], ["#floors", "What is inside"], ["#build", "Building progress"]] as const;

const HOMES = [
  { id: "studio", name: "Studio", floors: [3, 12], size: "550 sq ft", rooms: PLANS.studio, text: "One open room with a balcony across its whole width, and a kitchen that stays out of the way." },
  { id: "two", name: "Two-bedroom", floors: [13, 24], size: "980 sq ft", rooms: PLANS.twoBedroom, text: "Bedrooms at one end, living at the other, and a bathroom each." },
  { id: "penthouse", name: "Penthouse", floors: [25, 27], size: "1,650 sq ft", rooms: PLANS.penthouse, text: "Three bedrooms and a study behind a terrace that runs the full front of the building." },
] as const;

// What the city looks like as you go up. Real Colombo photographs, standing in for a view study.
const VIEWS = [
  { from: 22, id: "1791530431242-4e985c503bd1", text: "Clear to the horizon. You watch the weather arrive from the sea." },
  { from: 15, id: "1791530431675-c66814a74820", text: "Over the rooftops, with the whole city turning gold at six." },
  { from: 8, id: "1765153743359-cfd5b64b2b64", text: "The ocean starts to show between the towers." },
  { from: 1, id: "1765153743373-488f6107948d", text: "Eye level with the city, close enough to see the lights come on." },
] as const;

const INSIDE = [
  { floor: "28", name: "Sky lounge", text: "A bar, a long table and an open-air terrace, for residents and their guests.", image: "1780913363783-59bb4357e277" },
  { floor: "2", name: "Pool and gym", text: "A lap pool under the sky, with the gym looking over it.", image: "1741981439993-5a9cc8d4f0b5" },
  { floor: "2", name: "Work floor", text: "Quiet desks, call rooms and backup power, so working from home has somewhere to go.", image: "1737898415581-7dea57a1905b" },
  { floor: "1", name: "Lobby", text: "A front desk staffed all day and all night, and a room for parcels.", image: "1600585154526-990dced4db0d" },
] as const;

const STAGES = [["Foundations", "Complete"], ["Structure", `Floor ${BUILT} of ${FLOORS}`], ["Glass and outer walls", "Started"], ["Interiors", "Next"], ["Handover", "Last"]] as const;

const homeOn = (floor: number) => HOMES.find((home) => floor >= home.floors[0] && floor <= home.floors[1]);

function Tower({ floor, onPick }: { floor: number; onPick: (floor: number) => void }) {
  return (
    <svg viewBox="0 0 220 660" className="mer-tower" aria-hidden="true">
      <path d="M110 6v32" className="mer-tower-mast" />
      {Array.from({ length: FLOORS }, (_, index) => {
        const level = FLOORS - index;
        const y = 38 + index * 21;
        const inset = level > 24 ? 22 : 8;
        return (
          <g key={level} className={`mer-floor${level === floor ? " is-on" : ""}`} onClick={() => onPick(level)} onPointerEnter={(event) => event.pointerType === "mouse" && onPick(level)}>
            <rect x={inset} y={y} width={220 - inset * 2} height="21" className="mer-floor-slab" />
            {Array.from({ length: 9 }, (_, column) => {
              const lit = (level * 7 + column * 13 + ((level * column) % 5)) % 6 < 2;
              const width = (220 - inset * 2 - 14) / 9;
              return <rect key={column} x={inset + 8 + column * width} y={y + 4} width={width - 3} height="13" className={lit ? "mer-window is-lit" : "mer-window"} />;
            })}
          </g>
        );
      })}
      <path d="M0 638h220" className="mer-tower-mast" />
    </svg>
  );
}

function FloorExplorer({ floor, onPick }: { floor: number; onPick: (floor: number) => void }) {
  const home = homeOn(floor);
  const view = VIEWS.find((item) => floor >= item.from) ?? VIEWS[3];
  return (
    <section className="mer-explore" id="tower">
      {VIEWS.map((item) => (
        <Image key={item.id} src={photo(item.id, 2200)} alt="" fill loading="eager" sizes="100vw" className={`smp-cover mer-view${item === view ? " is-on" : ""}`} style={{ "--lift": floor / FLOORS } as CSSProperties} />
      ))}
      <div className="mer-explore-shade" />
      <div className="mer-explore-grid">
        <Tower floor={floor} onPick={onPick} />
        <div className="mer-explore-copy">
          <h2>Pick a floor. See the evening from it.</h2>
          <p className="mer-floor-number" aria-live="polite"><span>Floor</span>{floor}</p>
          <label className="mer-slider">
            <span className="smp-sr">Floor</span>
            <input type="range" min={1} max={FLOORS} value={floor} onChange={(event) => onPick(Number(event.target.value))} />
          </label>
        </div>
        <div className="mer-explore-facts">
          <p>{view.text}</p>
          <dl>
            <div><dt>Height</dt><dd>about {Math.round(4 + floor * 3.3)} m</dd></div>
            <div><dt>On this floor</dt><dd>{home ? home.name : floor === FLOORS ? "Sky lounge" : floor === 1 ? "Lobby" : "Pool, gym and work floor"}</dd></div>
            {home ? <div><dt>Size</dt><dd>{home.size}</dd></div> : null}
          </dl>
          <a href="#enquire" className="mer-button">{home ? `Ask about floor ${floor}` : "Ask us a question"}</a>
        </div>
      </div>
    </section>
  );
}

function Homes() {
  const [active, setActive] = useState(1);
  const home = HOMES[active];
  return (
    <section className="mer-homes" id="homes">
      <div className="mer-homes-tabs" role="tablist" aria-label="Home type">
        {HOMES.map((item, index) => (
          <button key={item.id} type="button" role="tab" id={`mer-tab-${item.id}`} aria-controls="mer-home" aria-selected={index === active} onClick={() => setActive(index)}>{item.name}</button>
        ))}
      </div>
      <div className="mer-home" id="mer-home" role="tabpanel" aria-labelledby={`mer-tab-${home.id}`}>
        <div className="mer-home-plan" key={home.id}><PlanDrawing rooms={home.rooms} label={`Floor plan of the ${home.name}`} /></div>
        <div className="mer-home-text">
          <p>{home.text}</p>
          <dl>
            <div><dt>Size</dt><dd>{home.size}</dd></div>
            <div><dt>Floors</dt><dd>{home.floors[0]} to {home.floors[1]}</dd></div>
            <div><dt>Price</dt><dd>On request</dd></div>
          </dl>
          <a href="#enquire" className="mer-button">Send me this plan</a>
        </div>
      </div>
    </section>
  );
}

function Inside() {
  const [active, setActive] = useState(0);
  return (
    <section className="mer-inside" id="floors">
      <div className="mer-inside-photo">
        {INSIDE.map((item, index) => <Image key={item.name} src={photo(item.image)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className={`smp-cover${index === active ? " is-on" : ""}`} />)}
      </div>
      <div className="mer-inside-list">
        <h2>The lift stops here too.</h2>
        {INSIDE.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === active} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}>
            <i>{item.floor}</i>
            <span><strong>{item.name}</strong>{item.text}</span>
          </button>
        ))}
        <p>Two basement levels hold a parking bay for every home, with EV charging.</p>
      </div>
    </section>
  );
}

export function MeridianSite({ embedded = false }: { embedded?: boolean }) {
  const [floor, setFloor] = useState(17);
  const [picked, setPicked] = useState(false);
  return (
    <SampleShell theme={SAMPLE_THEMES.meridian} embedded={embedded}>
      <SampleHeader brand={<>Meridian<br />Heights</>} label="Meridian Heights" links={LINKS} cta="Book a viewing" />
      <main>
        <section className="mer-hero" data-track="">
          <Image src={photo("1791530431445-26ae351a150b", 2400)} alt="Colombo's towers lit up at dusk, with the sea behind" fill priority sizes="100vw" className="smp-cover" />
          <h1>Colombo looks better from up here.</h1>
          <div className="mer-hero-foot">
            <p>Twenty-eight floors of studios, two-bedroom homes and penthouses in Rajagiriya.</p>
            <a href="#tower" className="mer-button">Choose a floor</a>
          </div>
        </section>

        <FloorExplorer floor={floor} onPick={(next) => { setFloor(next); setPicked(true); }} />
        <Homes />
        <Inside />

        <section className="mer-build" id="build">
          <h2 data-rv="">The structure has reached floor {BUILT}.</h2>
          <div className="mer-build-bars" aria-hidden="true" data-rv="">
            {Array.from({ length: FLOORS }, (_, index) => <i key={index} className={index < BUILT ? "is-built" : undefined} style={{ "--i": index } as CSSProperties} />)}
          </div>
          <ol>{STAGES.map(([stage, state]) => <li key={stage} data-rv=""><strong>{stage}</strong><span>{state}</span></li>)}</ol>
          <p>Buyers get new site photos every month, and see this page update as each floor is poured.</p>
        </section>

        <section className="mer-enquire" id="enquire">
          <Image src={photo("1788927796219-35f6c27e6422", 2200)} alt="" fill sizes="100vw" className="smp-cover" />
          <div className="mer-enquire-card">
            <h2>See it after dark.</h2>
            <p>Viewings run until eight in the evening. Leave your number, from any country, and we will call you.</p>
            <SampleEnquiryForm interests={HOMES.map((home) => home.name)} chosen={picked ? `floor ${floor}` : undefined} />
          </div>
        </section>
      </main>
      <footer className="mer-footer"><p>Meridian Heights, Rajagiriya</p><p>{SAMPLE_NOTE}</p></footer>
    </SampleShell>
  );
}
