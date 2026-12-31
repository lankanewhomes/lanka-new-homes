"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { samplePath } from "../sample-pages";
import { photo } from "../sample-themes";
import { PLANTING, PLOTS, SitePlan, VILLAS, type Plot, type VillaId } from "./halcyon-data";
import { HalcyonFrame } from "./halcyon-frame";


const STATEMENT = "We drew the trees first, then the paths between them. Only then, where the shade allowed, did we draw thirty-two homes.";

const GALLERY = [
  { id: "1790276319469-e495208bfd45", wide: true, caption: "Dining room, Garden Villa" },
  { id: "1760067537620-6aaab015fba5", wide: false, caption: "Courtyard side of the living room" },
  { id: "1786654026766-8c6422fcbb84", wide: false, caption: "Stepping stones to the terrace" },
  { id: "1762117360871-f11fbad00ee1", wide: true, caption: "Outdoor kitchen, Pool Villa" },
  { id: "1762117360817-95a0c71a405e", wide: true, caption: "Evening light, Terrace Villa" },
] as const;

const NEARBY = [["Wetland park", "5"], ["International school", "8"], ["Shopping mall", "10"], ["Private hospital", "12"], ["Expressway", "15"]] as const;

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
                <p className="hal-villa-foot"><span>Price on request</span><Link href={samplePath("halcyon", villa.slug)} className="smp-link">See inside the {villa.name}</Link></p>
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
    <HalcyonFrame embedded={embedded}>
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
                <Link href={samplePath("halcyon", "villas")} className="hal-hero-link">Compare the villas</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="hal-statement" data-track="">
          <p style={{ "--n": words.length } as CSSProperties}>
            {words.map((word, index) => <span key={index} style={{ "--i": index } as CSSProperties}>{word} </span>)}
          </p>
        </section>

        <SitePlan title="Choose your place in the garden." plot={plot} onPick={(next) => { setPlot(next); setPicked(true); }} />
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
            <p><Link href={samplePath("halcyon", "garden")} className="hal-more">See what flowers in each month</Link></p>
          </div>
        </section>

        <section className="hal-location" id="location">
          <h2 data-rv="">Minutes from everything, by car.</h2>
          <ol>
            {NEARBY.map(([place, minutes]) => <li key={place} data-rv="" style={{ "--m": minutes } as CSSProperties}><strong>{minutes}</strong><span>{place}</span></li>)}
          </ol>
          <p><Link href={samplePath("halcyon", "location")} className="hal-more">Open the map</Link></p>
        </section>

        <section className="hal-enquire" id="enquire">
          <div>
            <h2>Come for a walk under the trees.</h2>
            <p>Leave your number and we will call to arrange a visit. Living abroad? Choose your country code and we will show you around by video.</p>
          </div>
          <SampleEnquiryForm interests={VILLAS.map((villa) => villa.name)} chosen={picked ? `plot ${plot.number}` : undefined} />
        </section>
      </main>
    </HalcyonFrame>
  );
}
