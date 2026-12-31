"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { useScrollScene } from "../sample-shell";
import { samplePath } from "../sample-pages";
import { photo } from "../sample-themes";
import { MONTHS, VILLAS } from "./azure-cove-data";
import { AzureCoveFrame } from "./azure-cove-frame";


const DAY = [
  { time: "6:10", title: "The beach is still yours.", text: "The path from your deck to the sand is forty steps. Nobody else uses it.", image: "1589534345827-e619f9b2dd2b", tint: "#f6dcb4", ink: "#3d2a14" },
  { time: "10:30", title: "Shade, a book, a short walk.", text: "Old coconut palms stay where they are. The villas are placed between them.", image: "1790276319864-a545185e307d", tint: "#c9e8ee", ink: "#0b3a4a" },
  { time: "14:00", title: "Too hot for sand. Right for the pool.", text: "The shared pool faces the sea, with a kitchen beside it that serves lunch late.", image: "1793891703750-e289659d9ff0", tint: "#8fd0da", ink: "#06303d" },
  { time: "18:20", title: "Everyone stops to look.", text: "Every living room faces west, so the sunset comes to you.", image: "1774423864869-702b21c2490a", tint: "#e59a7a", ink: "#3c1420" },
  { time: "20:45", title: "Only the waves after this.", text: "Low lights, no road noise, and somebody at the gate all night.", image: "1671739961759-dcfdabf1cf6c", tint: "#23304f", ink: "#f0e9ee" },
] as const;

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
    <AzureCoveFrame embedded={embedded}>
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
                <Link href={samplePath("azure-cove", villa.slug)}>See inside</Link>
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
          <p data-rv="">Away for part of the year? The on-site team airs the rooms, waters the garden and has the lights on when you land. <Link href={samplePath("azure-cove", "owning")} className="azu-more">How owning one works</Link></p>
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
    </AzureCoveFrame>
  );
}
