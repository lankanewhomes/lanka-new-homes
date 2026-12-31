"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanWalk } from "../plan-walk";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { useScrollScene } from "../sample-shell";
import { photo } from "../sample-themes";
import { TYPES, VILLAS } from "./highgrove-data";
import { HighgroveFrame } from "./highgrove-frame";
import "./highgrove-pages.css";

const to = (page: SamplePageId<"highgrove">) => samplePath("highgrove", page);
type TypeId = keyof typeof TYPES;
const TAKEN: readonly number[] = [1, 6];
const numbersOf = (type: TypeId) => VILLAS.flatMap((villa, index) => (villa.type === type ? [index] : []));

const MORE = {
  ridge: {
    hero: "1552394459-917cbbffbc84", line: "You are above the weather, most mornings.",
    more: "No stairs, no corridor. The bedrooms face the sunrise and the terrace faces the sunset, and the kitchen gets a little of both.",
    photos: [["1727271173705-c9c6fad3acbb", "Fire lit by five, December to February"], ["1797397973616-419ef40eea17", "Main bedroom, curtains optional"]],
  },
  tea: {
    hero: "1641149750086-b11cd21d1f60", line: "Step off the veranda and you are in the rows.",
    more: "Built the way planters built: one deep veranda, thick walls, a tin roof that makes rain worth listening to.",
    photos: [["1720706439286-a642d2cd0db2", "The veranda, two chairs, one job"], ["1697299261617-91f3902bfeea", "The small sitting room"]],
  },
  valley: {
    hero: "1756244866467-f4682840070c", line: "The last house before the view.",
    more: "Four bedrooms, a study, and a pool that looks as if it might pour into the reservoir. It does not. We checked.",
    photos: [["1698933787134-af2d451985c7", "Living room, with the stove going"], ["1797675889930-bd72b34957b5", "Bedroom on the valley side"]],
  },
} as const;

function VillasPage() {
  const [active, setActive] = useState(0);
  const type = VILLAS[active].type;
  return (
    <HighgroveFrame solid>
      <main className="higp-list">
        <div className="higp-list-photo">{(Object.keys(TYPES) as TypeId[]).map((id) => <Image key={id} src={photo(MORE[id].hero, 1800)} alt="" fill priority sizes="(min-width: 900px) 45vw, 100vw" className={`smp-cover${id === type ? " is-on" : ""}`} />)}</div>
        <div>
          <h1>From the ridge down.</h1>
          <ol>
            {VILLAS.map((villa, index) => (
              <li key={villa.x} className={TAKEN.includes(index) ? "is-taken" : undefined} onPointerEnter={() => setActive(index)}>
                <Link href={to(TYPES[villa.type].slug)} onFocus={() => setActive(index)}>
                  <strong>{villa.height}<small> m</small></strong>
                  <span>Villa {index + 1}, {TYPES[villa.type].name}</span>
                  <span>{TAKEN.includes(index) ? "Reserved" : "Open"}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p>Every hundred metres up is a little cooler. Bring a jumper for villa 1.</p>
        </div>
      </main>
    </HighgroveFrame>
  );
}

const ORDER: readonly TypeId[] = ["ridge", "tea", "valley"];

function VillaPage({ id }: { id: TypeId }) {
  const type = TYPES[id];
  const more = MORE[id];
  const next = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length];
  const numbers = numbersOf(id);
  return (
    <HighgroveFrame>
      <main>
        <section className="higp-hero" data-track="">
          <Image src={photo(more.hero, 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
          <div className="hig-mist" aria-hidden="true" />
          <h1>{type.name}</h1>
        </section>
        <section className="higp-about">
          <h2 data-rv="">{more.line}</h2>
          <div data-rv=""><p>{more.more}</p><p>{type.facts}. {numbers.length} on the hill, between {VILLAS[numbers[numbers.length - 1]].height} and {VILLAS[numbers[0]].height} metres. Price on request.</p></div>
        </section>
        <section className="higp-plan"><PlanWalk rooms={type.rooms} sqft={type.sqft} label={`Floor plan of the ${type.name}`} /></section>
        <section className="higp-photos">{more.photos.map(([image, text]) => <figure key={image} data-rv=""><div><Image src={photo(image, 1800)} alt="" fill sizes="(min-width: 900px) 60vw, 100vw" className="smp-cover" /></div><figcaption>{text}</figcaption></figure>)}</section>
        <section className="higp-pick">
          <h2 data-rv="">Choose your height.</h2>
          <ul>
            {numbers.map((index) => (
              <li key={index} data-rv=""><strong>{VILLAS[index].height} m</strong><span>Villa {index + 1}</span>{TAKEN.includes(index) ? <span>Reserved</span> : <Link href={askPath("highgrove", `villa ${index + 1}, ${type.name}`)}>Ask about it</Link>}</li>
            ))}
          </ul>
        </section>
        <Link href={to(TYPES[next].slug)} className="higp-next"><span>{id === "valley" ? "Back up to the" : "Further down the hill"}</span><strong>{TYPES[next].name}</strong></Link>
      </main>
    </HighgroveFrame>
  );
}

const LEAF = [
  { time: "7 am", title: "Two leaves and a bud", text: "Only the top of the bush is picked, by hand, every seven days.", image: "1499848144902-af767f6d0c7f" },
  { time: "11 am", title: "Weighed and carried", text: "The sacks come down the same path you walk before breakfast.", image: "1687179653424-dd5456711be1" },
  { time: "Overnight", title: "Wilted, then rolled", text: "A night in long troughs, then the big rollers. The smell of cut apples reaches the lower villas.", image: "1644335471325-52e2d44fca64" },
  { time: "Next morning", title: "Dried, poured, tasted", text: "By nine there is a row of cups on the factory bench. You can come and disagree.", image: "1765153743332-949b8d623d92" },
] as const;
const KEEPING = [["A path through the rows", "Three kilometres, from the ridge to the stream."], ["Your share", "A chest of the season's tea for every house, each year."], ["A caretaker on the hill", "Lights, gardens, firewood, and a call if a storm is coming."], ["Spring water", "Tested every month, stored for two weeks."]] as const;

function EstatePage() {
  return (
    <HighgroveFrame>
      <main>
        <section className="higp-hero is-tall" data-track="">
          <Image src={photo("1593335663758-4da70281a917", 2400)} alt="Tea rows from above, in soft light" fill priority sizes="100vw" className="smp-cover" />
          <div className="hig-mist" aria-hidden="true" />
          <h1>One day in the life of a leaf</h1>
        </section>
        <section className="higp-leaf">
          {LEAF.map((step) => (
            <article key={step.title}>
              <div className="higp-leaf-photo" data-rv=""><Image src={photo(step.image, 1600)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div>
              <div data-rv=""><p>{step.time}</p><h2>{step.title}</h2><p>{step.text}</p></div>
            </article>
          ))}
        </section>
        <section className="higp-keep">
          <h2 data-rv="">What comes with living on it.</h2>
          <dl>{KEEPING.map(([name, text]) => <div key={name} data-rv=""><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        </section>
      </main>
    </HighgroveFrame>
  );
}

const WEEKEND = [
  { day: "Friday", time: "5:40 pm", title: "The last bend.", text: "The road stops climbing, the windows go down, and somebody says it smells like tea. It does.", image: "1578517929034-db013fd86597", sky: "#f0c9a4", ink: "#3a2314" },
  { day: "Friday", time: "8 pm", title: "Fire first, then dinner.", text: "The caretaker has it lit. There is rice and curry from the village, or whatever you carried up.", image: "1698933787104-3f91cf25909c", sky: "#3a241d", ink: "#f6e6d8" },
  { day: "Saturday", time: "6:15 am", title: "Nothing but white.", text: "Stand on the terrace with a cup. The valley arrives one row at a time.", image: "1552152370-fb05b25ff17d", sky: "#dfe7ec", ink: "#1f2f2b" },
  { day: "Saturday", time: "2 pm", title: "Rain. Good.", text: "It comes most afternoons and leaves by four. This is what the veranda is for.", image: "1504252060324-1c76e2e09939", sky: "#8fa3a2", ink: "#101c1a" },
  { day: "Sunday", time: "10 am", title: "One more walk down to the stream.", text: "You will leave at noon. That is what everybody says.", image: "1586193804147-64d5c02ef9c1", sky: "#c7d9a8", ink: "#1b2f1d" },
] as const;

function WeekendPage() {
  const { ref, scene } = useScrollScene<HTMLElement>(WEEKEND.length);
  const now = WEEKEND[scene];
  return (
    <HighgroveFrame solid>
      <main>
        <section ref={ref} className="higp-weekend" style={{ "--sky": now.sky, "--sky-ink": now.ink, "--scenes": WEEKEND.length } as CSSProperties}>
          <div className="higp-weekend-pin">
            <h1 className="smp-sr">A weekend at Highgrove</h1>
            <div className="higp-weekend-photo">{WEEKEND.map((item, index) => <Image key={item.image} src={photo(item.image, 1800)} alt="" fill loading="eager" sizes="(min-width: 900px) 50vw, 100vw" className={`smp-cover${index === scene ? " is-on" : ""}`} />)}</div>
            <div className="higp-weekend-copy" key={now.title}><p>{now.day}, {now.time}</p><h2>{now.title}</h2><p>{now.text}</p></div>
          </div>
        </section>
        <section className="higp-invite"><h2 data-rv="">Try one before you buy one.</h2><p data-rv="">We keep villa 4 for guests who are deciding. Two nights, no presentation.</p><Link href={to("contact")}>Choose a weekend</Link></section>
      </main>
    </HighgroveFrame>
  );
}

const CLIMB = [
  { name: "Kandy", height: 500, x: 60, y: 372, text: "Leave after breakfast. Fill the tank here." },
  { name: "Gampola", height: 480, x: 330, y: 380, text: "Follow the river. Stop for fruit." },
  { name: "Pussellawa", height: 920, x: 760, y: 196, text: "The first tea, then nothing but tea." },
  { name: "Highgrove", height: 1184, x: 1080, y: 86, text: "Through the gate. Somebody will wave." },
] as const;

function GettingHerePage() {
  return (
    <HighgroveFrame solid>
      <main>
        <section className="higp-climb" data-track="">
          <h1>It is uphill all the way. That is the point.</h1>
          <div className="higp-climb-scroll">
            <svg viewBox="0 0 1140 440" role="img" aria-label="The road from Kandy at about 500 metres up to Highgrove at 1,184 metres">
              <path d="M0 376C80 366 180 392 330 380S520 330 600 270 690 210 760 196 900 176 960 136 1040 88 1140 80V440H0Z" className="higp-climb-hill" />
              <path d="M60 372C160 382 240 388 330 380S520 330 600 270 690 210 760 196 900 176 960 136 1040 92 1080 86" pathLength={1} className="higp-climb-road" />
              {CLIMB.map((stop, index) => <g key={stop.name}><circle cx={stop.x} cy={stop.y} r="9" /><text x={stop.x} y={stop.y - 46} textAnchor={index === 0 ? "start" : index === 3 ? "end" : "middle"}>{stop.name}</text><text x={stop.x} y={stop.y - 22} textAnchor={index === 0 ? "start" : index === 3 ? "end" : "middle"} className="is-small">about {stop.height} m</text></g>)}
            </svg>
          </div>
          <ol>{CLIMB.map((stop) => <li key={stop.name}><h2>{stop.name}</h2><p>{stop.text}</p></li>)}</ol>
        </section>
        <section className="higp-ways">
          <Image src={photo("1544451822-38e32b887c08", 2200)} alt="Tea leaves in the foreground with mist on the slope behind" fill sizes="100vw" className="smp-cover" />
          <dl>
            <div data-rv=""><dt>By car</dt><dd>About an hour and a half from Kandy. The last part is narrow, slow and lovely.</dd></div>
            <div data-rv=""><dt>By train</dt><dd>Get off at Gampola or Nawalapitiya. We will be on the platform.</dd></div>
            <div data-rv=""><dt>From the airport</dt><dd>Half a day. Tell us your flight and we will plan a stop for lunch.</dd></div>
          </dl>
        </section>
      </main>
    </HighgroveFrame>
  );
}

function ContactPage() {
  return (
    <HighgroveFrame>
      <main className="higp-contact">
        <Image src={photo("1775479788431-7801d72f6f5e", 2400)} alt="" fill priority sizes="100vw" className="smp-cover" />
        <div><h1>Come up for a weekend.</h1><p>Tell us when, and how many of you. We will send directions, a packing list and a photo of that morning&apos;s mist.</p><p>Abroad for now? We can walk the slope with a camera and you can choose the height from there.</p></div>
        <div className="higp-contact-card" id="enquire"><SampleEnquiryForm interests={Object.values(TYPES).map((type) => type.name)} /></div>
      </main>
    </HighgroveFrame>
  );
}

export function HighgrovePage({ page }: { page: SamplePageId<"highgrove"> }) {
  switch (page) {
    case "villas": return <VillasPage />;
    case "ridge-villa": return <VillaPage id="ridge" />;
    case "tea-house": return <VillaPage id="tea" />;
    case "valley-villa": return <VillaPage id="valley" />;
    case "estate": return <EstatePage />;
    case "weekend": return <WeekendPage />;
    case "getting-here": return <GettingHerePage />;
    case "contact": return <ContactPage />;
  }
}
