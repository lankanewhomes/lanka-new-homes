"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { samplePath } from "../sample-pages";
import { photo } from "../sample-themes";
import { BUILT, FLOORS, homeOn, HOMES, Tower, VIEWS } from "./meridian-data";
import { MeridianFrame } from "./meridian-frame";

const INSIDE = [
  { floor: "28", name: "Sky lounge", text: "A bar, a long table and an open-air terrace, for residents and their guests.", image: "1780913363783-59bb4357e277" },
  { floor: "2", name: "Pool and gym", text: "A lap pool under the sky, with the gym looking over it.", image: "1741981439993-5a9cc8d4f0b5" },
  { floor: "2", name: "Work floor", text: "Quiet desks, call rooms and backup power, so working from home has somewhere to go.", image: "1737898415581-7dea57a1905b" },
  { floor: "1", name: "Lobby", text: "A front desk staffed all day and all night, and a room for parcels.", image: "1600585154526-990dced4db0d" },
] as const;

const STAGES = [["Foundations", "Complete"], ["Structure", `Floor ${BUILT} of ${FLOORS}`], ["Glass and outer walls", "Started"], ["Interiors", "Next"], ["Handover", "Last"]] as const;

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
          <Link href={samplePath("meridian", home.slug)} className="mer-button">See inside the {home.name.toLowerCase()}</Link>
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
        <p>Two basement levels hold a parking bay for every home, with EV charging. <Link href={samplePath("meridian", "building")} className="mer-more">See what is open, hour by hour</Link></p>
      </div>
    </section>
  );
}

export function MeridianSite({ embedded = false }: { embedded?: boolean }) {
  const [floor, setFloor] = useState(17);
  const [picked, setPicked] = useState(false);
  return (
    <MeridianFrame embedded={embedded}>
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
          <p>Buyers get new site photos every month, and see this page update as each floor is poured. <Link href={samplePath("meridian", "progress")} className="mer-more">See every month so far</Link></p>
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
    </MeridianFrame>
  );
}
