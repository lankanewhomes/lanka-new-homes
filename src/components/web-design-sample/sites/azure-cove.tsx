"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { SampleHeader, SampleShell, useScrollScene } from "../sample-shell";
import { photo, SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./azure-cove.css";

const LINKS = [["#day", "A day here"], ["#villas", "Villas"], ["#season", "The seasons"], ["#getting-here", "Getting here"]] as const;

const DAY = [
  { time: "6:10", title: "The beach is still yours.", text: "The path from your deck to the sand is forty steps. Nobody else uses it.", image: "1589534345827-e619f9b2dd2b", tint: "#f6dcb4", ink: "#3d2a14" },
  { time: "10:30", title: "Shade, a book, a short walk.", text: "Old coconut palms stay where they are. The villas are placed between them.", image: "1790276319864-a545185e307d", tint: "#c9e8ee", ink: "#0b3a4a" },
  { time: "14:00", title: "Too hot for sand. Right for the pool.", text: "The shared pool faces the sea, with a kitchen beside it that serves lunch late.", image: "1793891703750-e289659d9ff0", tint: "#8fd0da", ink: "#06303d" },
  { time: "18:20", title: "Everyone stops to look.", text: "Every living room faces west, so the sunset comes to you.", image: "1774423864869-702b21c2490a", tint: "#e59a7a", ink: "#3c1420" },
  { time: "20:45", title: "Only the waves after this.", text: "Low lights, no road noise, and somebody at the gate all night.", image: "1671739961759-dcfdabf1cf6c", tint: "#23304f", ink: "#f0e9ee" },
] as const;

const VILLAS = [
  { name: "Reef Suite", facts: "1 bedroom, 750 sq ft", rooms: PLANS.seaSuite, image: "1790276317950-cd0cad99655d", text: "One generous room, one wide deck. Made for two people and a suitcase." },
  { name: "Horizon Villa", facts: "2 bedrooms, 1,400 sq ft", rooms: PLANS.seaVilla, image: "1790276319296-1a47fce989ff", text: "Two bedrooms, both with the sea in the window, and a plunge pool off the deck." },
  { name: "Tidewater Villa", facts: "3 bedrooms, 2,100 sq ft", rooms: PLANS.seaHouse, image: "1776761420412-e6451f458162", text: "The one closest to the water. Its deck is as wide as the house." },
] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const SEASONS = [
  { name: "Calm swimming", months: [0, 1, 2, 3, 10, 11] },
  { name: "Whale watching", months: [0, 1, 2, 3, 10, 11] },
  { name: "Big waves and green hills", months: [4, 5, 6, 7, 8] },
] as const;

const NEARBY = [["Mirissa harbour", "5 min walk"], ["Weligama Bay", "10 min"], ["Southern Expressway", "15 min"], ["Matara", "20 min"], ["Galle Fort", "50 min"]] as const;

function Day() {
  const { ref, scene } = useScrollScene<HTMLElement>(DAY.length);
  const now = DAY[scene];
  return (
    <section ref={ref} className="azu-day" id="day" style={{ "--tint": now.tint, "--day-ink": now.ink, "--scenes": DAY.length } as CSSProperties}>
      <div className="azu-day-pin">
        <div className="azu-day-photos">
          {DAY.map((item, index) => <Image key={item.time} src={photo(item.image, 1800)} alt="" fill loading="eager" sizes="(min-width: 900px) 58vw, 100vw" className={`smp-cover${index <= scene ? " is-on" : ""}`} />)}
        </div>
        <div className="azu-day-copy" key={now.time}>
          <p className="azu-clock">{now.time}</p>
          <h2>{now.title}</h2>
          <p>{now.text}</p>
        </div>
        <ol className="azu-day-dots" aria-hidden="true">{DAY.map((item, index) => <li key={item.time} className={index === scene ? "is-on" : undefined}>{item.time}</li>)}</ol>
      </div>
    </section>
  );
}

export function AzureCoveSite({ embedded = false }: { embedded?: boolean }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.azureCove} embedded={embedded}>
      <SampleHeader brand="Azure Cove" label="Azure Cove" links={LINKS} cta="Plan a visit" />
      <main>
        <section className="azu-hero" data-track="">
          <Image src={photo("1734279135136-dcaca9fdffaf", 2400)} alt="Mirissa bay from above, palms in front and a long curve of sand" fill priority sizes="100vw" className="smp-cover" />
          <h1>Six villas and <em>the whole sea.</em></h1>
          <div className="azu-hero-foot">
            <p>A small beachfront development on the quiet end of Mirissa.</p>
            <a href="#villas" className="azu-button">See the villas</a>
          </div>
        </section>

        <Day />

        <section className="azu-villas" id="villas">
          <h2 data-rv="">Three sizes. <em>One view.</em></h2>
          {VILLAS.map((villa) => (
            <article key={villa.name} data-rv="">
              <div className="azu-villa-photo"><Image src={photo(villa.image)} alt="" fill sizes="(min-width: 900px) 62vw, 100vw" className="smp-cover" /></div>
              <div className="azu-villa-card">
                <h3>{villa.name}</h3>
                <p>{villa.facts}</p>
                <PlanDrawing rooms={villa.rooms} label={`Floor plan of the ${villa.name}`} />
                <p>{villa.text}</p>
                <a href="#enquire">Price on request</a>
              </div>
            </article>
          ))}
        </section>

        <section className="azu-season" id="season">
          <h2 data-rv="">When is the sea at its best?</h2>
          <div className="azu-season-scroll" data-rv="">
            <table>
              <thead><tr><td />{MONTHS.map((month) => <th key={month} scope="col">{month}</th>)}</tr></thead>
              <tbody>
                {SEASONS.map((season) => (
                  <tr key={season.name}>
                    <th scope="row">{season.name}</th>
                    {MONTHS.map((month, index) => {
                      const on = (season.months as readonly number[]).includes(index);
                      return <td key={month} className={on ? "is-on" : undefined}><span className="smp-sr">{on ? "yes" : "no"}</span></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p data-rv="">Away for part of the year? The on-site team airs the rooms, waters the garden and has the lights on when you land.</p>
        </section>

        <section className="azu-here" id="getting-here">
          <div className="azu-here-photo"><Image src={photo("1580910527739-556eb89f9d65", 1800)} alt="Coconut palms on a red headland above bright water" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div>
          <div>
            <h2 data-rv="">The harbour is a five-minute walk.</h2>
            <ul>{NEARBY.map(([place, time]) => <li key={place} data-rv=""><span>{place}</span><strong>{time}</strong></li>)}</ul>
          </div>
        </section>

        <section className="azu-enquire" id="enquire">
          <Image src={photo("1732234009488-727833489d53", 2200)} alt="" fill sizes="100vw" className="smp-cover" />
          <div>
            <h2>Stay a night <em>before you decide.</em></h2>
            <p>Tell us when you are in Sri Lanka and we will hold a room. Not in the country yet? We will call you there.</p>
          </div>
          <SampleEnquiryForm interests={VILLAS.map((villa) => villa.name)} />
        </section>
      </main>
      <footer className="azu-footer"><p>Azure Cove, Mirissa</p><p>{SAMPLE_NOTE}</p></footer>
    </SampleShell>
  );
}
