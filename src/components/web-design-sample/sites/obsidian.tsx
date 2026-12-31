"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./obsidian.css";

const LINKS = [["#light", "Light"], ["#villas", "Villas"], ["#materials", "Materials"], ["#place", "Place"]] as const;

const HOUSES = [
  { name: "Monolith", beds: "4 bedrooms", size: "2,900 sq ft", state: "Available", rooms: PLANS.monolith },
  { name: "Courtyard", beds: "4 bedrooms, study", size: "3,400 sq ft", state: "Available", rooms: PLANS.courtyard },
  { name: "Pavilion", beds: "4 bedrooms, study", size: "4,100 sq ft", state: "Reserved", rooms: PLANS.pavilion },
] as const;

const MATERIALS = [
  { name: "Concrete", text: "Poured on site against timber boards. The grain stays in the wall.", image: "1774516534469-207d101681e1" },
  { name: "Glass", text: "Floor to ceiling, set deep under the slab so the rooms stay cool.", image: "1774516534119-7324f9948176" },
  { name: "Steel", text: "Black, thin, and only where something needs holding up.", image: "1777795626906-48063e49d4d6" },
  { name: "Shadow", text: "It moves across every room through the day. We drew it before the furniture.", image: "1772223480849-11c5ec6d78ef" },
] as const;

const PLACE = [["Parkland", 6], ["Expressway", 9], ["International school", 10], ["Private hospital", 12], ["Colombo centre", 20]] as const;

function LightStudy() {
  const [split, setSplit] = useState(46);
  const src = photo("1774516534068-77422d9226e6", 2200);
  return (
    <section className="obs-light" id="light" style={{ "--split": `${split}%` } as CSSProperties}>
      <div className="obs-light-stage">
        <Image src={src} alt="A concrete living room with a planted court and a long view" fill sizes="100vw" className="smp-cover" />
        <div className="obs-light-negative"><Image src={src} alt="" fill sizes="100vw" className="smp-cover" /></div>
        <span className="obs-light-line" aria-hidden="true" />
        <label>
          <span className="smp-sr">Drag between the negative and the print</span>
          <input type="range" min={0} max={100} value={split} onChange={(event) => setSplit(Number(event.target.value))} />
        </label>
        <p aria-hidden="true"><span>Negative</span><span>Print</span></p>
      </div>
      <p>Drag across the room. The shadows were planned as carefully as the light.</p>
    </section>
  );
}

function Houses() {
  const [active, setActive] = useState(1);
  const house = HOUSES[active];
  return (
    <section className="obs-houses" id="villas">
      <div className="obs-houses-plan" key={house.name}><PlanDrawing rooms={house.rooms} label={`Floor plan of the ${house.name} villa`} /></div>
      <div className="obs-houses-list">
        {HOUSES.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === active} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}>
            <strong>{item.name}</strong>
            <span>{item.beds}</span><span>{item.size}</span><span>{item.state}</span>
          </button>
        ))}
        <a href="#enquire">Ask for the {house.name} drawings and price</a>
      </div>
    </section>
  );
}

export function ObsidianSite({ embedded = false }: { embedded?: boolean }) {
  const [material, setMaterial] = useState(0);
  return (
    <SampleShell theme={SAMPLE_THEMES.obsidian} embedded={embedded}>
      <SampleHeader brand="O" label="Obsidian Villas" links={LINKS} cta="Visit" />
      <main>
        <section className="obs-hero" data-track="">
          <Image src={photo("1791882895753-91928fe75c67", 2400)} alt="A wide-roofed villa in deep planting, seen from above in black and white" fill priority sizes="100vw" className="smp-cover" />
          <h1>Obsidian</h1>
          <p>Six villas in Pelawatte.<br />Concrete, glass, shade.</p>
          <a href="#villas">Enter</a>
        </section>

        <section className="obs-manifesto">
          <h2 data-rv="">No feature wall. No false ceiling. No second idea.</h2>
          <p data-rv="">Each house is one material, folded around one courtyard. What you pay for is proportion, and you notice it every morning.</p>
        </section>

        <LightStudy />
        <Houses />

        <section className="obs-materials" id="materials">
          <div className="obs-materials-photo">
            {MATERIALS.map((item, index) => <Image key={item.name} src={photo(item.image, 1800)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className={`smp-cover${index === material ? " is-on" : ""}`} />)}
          </div>
          <div className="obs-materials-list">
            {MATERIALS.map((item, index) => (
              <button key={item.name} type="button" aria-pressed={index === material} onClick={() => setMaterial(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setMaterial(index)}>{item.name}</button>
            ))}
            <p aria-live="polite">{MATERIALS[material].text}</p>
          </div>
        </section>

        <section className="obs-full" data-track=""><Image src={photo("1625390711106-3728815ebcd9", 2400)} alt="Light falling through stacked concrete frames" fill sizes="100vw" className="smp-cover" /></section>

        <section className="obs-place" id="place">
          <h2 data-rv="">Behind a wall. Near everything.</h2>
          <ul>{PLACE.map(([name, minutes]) => <li key={name} data-rv=""><span>{name}</span><i style={{ "--m": minutes } as CSSProperties} /><strong>{minutes} min</strong></li>)}</ul>
          <p data-rv="">Every villa: two covered parking bays, EV charging, its own pool, solar-ready roof, wiring for a full smart home, and one guarded gate for six families.</p>
        </section>

        <section className="obs-enquire" id="enquire">
          <h2>Visit.</h2>
          <div>
            <p>One family at a time, by appointment. Leave a number from any country and we will call.</p>
            <SampleEnquiryForm interests={HOUSES.map((house) => house.name)} />
          </div>
        </section>
      </main>
      <footer className="obs-footer"><p>{SAMPLE_NOTE}</p></footer>
    </SampleShell>
  );
}
