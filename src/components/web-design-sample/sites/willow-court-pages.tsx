"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanWalk } from "../plan-walk";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { askPath, samplePath, type SamplePageId } from "../sample-pages";
import { photo } from "../sample-themes";
import { AROUND, House, HOUSES, Monthly, QUESTIONS, RingMap, TYPES } from "./willow-court-data";
import { WillowCourtFrame } from "./willow-court-frame";
import "./willow-court-pages.css";

const to = (page: SamplePageId<"willow-court">) => samplePath("willow-court", page);
type TypeId = keyof typeof TYPES;
const IDS: readonly TypeId[] = ["starter", "family", "corner"];
const housesOf = (type: TypeId) => HOUSES.flatMap((house, index) => (house.type === type ? [index] : []));

const MORE = {
  starter: { colour: "#8cc5a2", show: 6, line: "Everything you need. No room you have to furnish to be polite.", cars: "1 bay", hero: "1765421618496-eff8dca7f3c6", photos: [["1600493505500-afac3fc363e6", "The small bedroom, which is not that small"], ["1719324924230-63781a3f18b9", "The back garden, big enough for a shed and an argument about it"]] },
  family: { colour: "#f3b72f", show: 2, line: "Four bedrooms, so nobody has to share with a brother.", cars: "1 bay", hero: "1667450799167-09e7dd903e59", photos: [["1763478958800-3a2a6321f645", "A bedroom for somebody under ten"], ["1628624997995-0f1fd6f29dce", "The living room, on a tidy day"]] },
  corner: { colour: "#f08a5d", show: 0, line: "Sun in the morning on one side, tea in the shade on the other.", cars: "2 bays", hero: "1752119491943-69bbabe34436", photos: [["1769690398773-7bd5122ab719", "Window seat in the upstairs study"], ["1634316888962-75074307f81c", "The side garden, only on corners"]] },
} as const satisfies Record<TypeId, unknown>;

/** One drawn house on its own, cut out of the street. */
function OneHouse({ index }: { index: number }) {
  return <div className="wilp-house" inert><svg viewBox={`${10 + index * 130} 40 150 304`}><House index={index} picked onPick={() => {}} /></svg></div>;
}

const ASK = [
  { id: "sleepers", question: "How many of you?", options: ["Two or three", "Four or five", "Six or more"] },
  { id: "cars", question: "How many cars?", options: ["One or none", "Two"] },
  { id: "garden", question: "And the garden?", options: ["Small is fine", "As much as possible"] },
] as const;

function HomesPage() {
  const [answers, setAnswers] = useState([1, 0, 0]);
  const best: TypeId = answers[1] === 1 || answers[2] === 1 || answers[0] === 2 ? "corner" : answers[0] === 0 ? "starter" : "family";
  return (
    <WillowCourtFrame solid>
      <main>
        <section className="wilp-find">
          <div>
            <h1>Which one is yours?</h1>
            {ASK.map((item, row) => (
              <fieldset key={item.id}>
                <legend>{item.question}</legend>
                {item.options.map((option, value) => <label key={option}><input type="radio" name={item.id} checked={answers[row] === value} onChange={() => setAnswers(answers.map((answer, index) => (index === row ? value : answer)))} /><span>{option}</span></label>)}
              </fieldset>
            ))}
          </div>
          <div className="wilp-found" key={best} style={{ "--card": MORE[best].colour } as CSSProperties} aria-live="polite">
            <OneHouse index={MORE[best].show} />
            <h2>The {TYPES[best].name} home</h2><p>{TYPES[best].facts}. {TYPES[best].text}</p>
            <Link href={to(TYPES[best].slug)} className="wil-button">See inside</Link>
          </div>
        </section>
        <section className="wilp-cards">
          <h2 data-rv="">All three, on one lane.</h2>
          <div>
            {IDS.map((id) => (
              <Link key={id} href={to(TYPES[id].slug)} data-rv="" style={{ "--card": MORE[id].colour } as CSSProperties}>
                <OneHouse index={MORE[id].show} /><h3>{TYPES[id].name}</h3>
                <p>{TYPES[id].facts}</p><p>{MORE[id].cars} for parking</p><p>{housesOf(id).filter((index) => !HOUSES[index].taken).length} still for sale</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </WillowCourtFrame>
  );
}

function HomePage({ id }: { id: TypeId }) {
  const [upstairs, setUpstairs] = useState(false);
  const type = TYPES[id];
  const more = MORE[id];
  const next = IDS[(IDS.indexOf(id) + 1) % IDS.length];
  return (
    <WillowCourtFrame solid>
      <main>
        <section className="wilp-top" style={{ "--card": more.colour } as CSSProperties}>
          <div><h1>{type.name} home</h1><p>{more.line}</p><ul><li>{type.facts}</li><li>{more.cars} for parking</li><li>Price on request</li></ul><Link href={askPath("willow-court", `${type.name} home`)} className="wil-button">Ask about it</Link></div>
          <OneHouse index={more.show} />
        </section>
        <section className="wilp-big"><div data-rv=""><Image src={photo(more.hero, 2200)} alt="" fill priority sizes="100vw" className="smp-cover" /></div></section>
        <section className="wilp-plan">
          <div className="wil-inside-head">
            <h2>Look in every room.</h2>
            <div role="group" aria-label="Choose a floor" className="wil-toggle">
              <button type="button" aria-pressed={!upstairs} onClick={() => setUpstairs(false)}>Downstairs</button>
              <button type="button" aria-pressed={upstairs} onClick={() => setUpstairs(true)}>Upstairs</button>
            </div>
          </div>
          <PlanWalk key={String(upstairs)} rooms={upstairs ? PLANS.townhouseUpper : PLANS.townhouseGround} sqft={type.floors[upstairs ? 1 : 0]} label={`${upstairs ? "Upstairs" : "Downstairs"} floor plan of the ${type.name} home`} />
          <p>The {type.name} home follows this layout{id === "corner" ? ", with an extra bay window and the study on the garden side" : id === "family" ? ", with a fourth bedroom under the roof" : ""}.</p>
        </section>
        <section className="wilp-photos">{more.photos.map(([image, text]) => <figure key={image} data-rv=""><div><Image src={photo(image)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div><figcaption>{text}</figcaption></figure>)}</section>
        <section className="wilp-doors">
          <h2 data-rv="">Pick your number.</h2>
          <ul>{housesOf(id).map((index) => <li key={index} style={{ "--wall": HOUSES[index].wall } as CSSProperties}>{HOUSES[index].taken ? <span><b>{index + 1}</b>Sold</span> : <Link href={askPath("willow-court", `number ${index + 1}`)}><b>{index + 1}</b>Ask about it</Link>}</li>)}</ul>
        </section>
        <Link href={to(TYPES[next].slug)} className="wilp-next" style={{ "--card": MORE[next].colour } as CSSProperties}><span>Next door</span><strong>{TYPES[next].name} home</strong></Link>
      </main>
    </WillowCourtFrame>
  );
}

const STAGES = [["You choose a house", 10], ["Foundation is in", 20], ["Walls are up", 20], ["Roof is on", 20], ["Floors and kitchen", 20], ["You get the keys", 10]] as const;
const PAPERS = ["National identity card or passport", "Proof of address", "Three months of payslips, or business accounts", "Six months of bank statements", "Tax number", "Power of attorney, if you are abroad"] as const;
const MORE_QUESTIONS = [["What if the building runs late?", "The agreement has the finish date in it, and what we pay you for each month after that."], ["Can I sell or rent it later?", "Yes, both. Tell the lane office so the gate knows who to expect."]] as const;

function BuyingPage() {
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState<readonly string[]>([]);
  const paid = STAGES.slice(0, stage + 1).reduce((sum, [, share]) => sum + share, 0);
  return (
    <WillowCourtFrame solid>
      <main>
        <section className="wilp-pay">
          <h1>You pay as it goes up.</h1>
          <div className="wilp-stages">
            {STAGES.map(([name, share], index) => (
              <button key={name} type="button" aria-pressed={index === stage} className={index <= stage ? "is-done" : undefined} onClick={() => setStage(index)} style={{ "--step": index } as CSSProperties}><strong>{share}%</strong><span>{name}</span></button>
            ))}
          </div>
          <p aria-live="polite">By this point you have paid <strong>{paid}%</strong>. {paid === 100 ? "The rest is moving boxes." : `The next ${STAGES[stage + 1][1]}% waits until the next stage is finished and you have seen it.`}</p>
        </section>
        <Monthly />
        <section className="wilp-papers">
          <div><h2>Papers the bank will ask for.</h2><p>Tick them off as you find them. {ready.length === PAPERS.length ? "That is all of them. Well done." : `${PAPERS.length - ready.length} to go.`}</p></div>
          <ul>{PAPERS.map((paper) => <li key={paper}><label><input type="checkbox" checked={ready.includes(paper)} onChange={(event) => setReady(event.target.checked ? [...ready, paper] : ready.filter((item) => item !== paper))} /><span>{paper}</span></label></li>)}</ul>
        </section>
        <section className="wil-questions"><h2>Good questions.</h2><div>{[...QUESTIONS, ...MORE_QUESTIONS].map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
      </main>
    </WillowCourtFrame>
  );
}

const SATURDAY = [
  { time: "7:30", title: "Bread, before it runs out", text: "Four minutes to the supermarket if you go the back way.", image: "1606788075819-9574a6edfab3", colour: "#fbe3a8" },
  { time: "10:00", title: "The playground at the end of the lane", text: "You can see it from the kitchen windows of the first nine houses.", image: "1759776050712-2b7880af8cd4", colour: "#d5ecdc" },
  { time: "1:00", title: "Nobody moves until three", text: "The back garden is in the shade by lunch. Bring a chair out and see who joins you.", image: "1768215882809-99534393395d", colour: "#ffd0c4" },
  { time: "6:00", title: "Everything with wheels comes out", text: "One gate and no through traffic, so they can keep going until it is dark.", image: "1599376672737-bd66af54c8f5", colour: "#bfe3f5" },
] as const;

function NeighbourhoodPage() {
  const [active, setActive] = useState(1);
  return (
    <WillowCourtFrame solid>
      <main>
        <section className="wil-around wilp-around">
          <RingMap active={active} />
          <div>
            <h1>Fifteen minutes covers most of life.</h1>
            <ul>{AROUND.map((place, index) => <li key={place.name}><button type="button" aria-pressed={index === active} onClick={() => setActive(index)} onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}><span>{place.name}</span><strong>{place.minutes} min</strong></button></li>)}</ul>
          </div>
        </section>
        <section className="wilp-saturday">
          <h2 data-rv="">A normal Saturday.</h2>
          {SATURDAY.map((item) => <article key={item.time} style={{ "--card": item.colour } as CSSProperties}><div className="wilp-saturday-photo"><Image src={photo(item.image)} alt="" fill sizes="(min-width: 900px) 50vw, 100vw" className="smp-cover" /></div><div><p>{item.time}</p><h3>{item.title}</h3><p>{item.text}</p></div></article>)}
        </section>
      </main>
    </WillowCourtFrame>
  );
}

const NEWS = [
  { title: "Number 3 has a front door", text: "Green, as promised. The Family home at number 3 is the first one you can walk through from front to back. Shoes off, please, the floors are new.", more: "Visits are on Saturdays and Sundays, ten to four. The kitchen is fitted, the upstairs bathroom is waiting for its mirror, and the garden has grass in one half so you can see the difference.", colour: "#d5ecdc", image: "1773332589460-5a5d43c80f5b" },
  { title: "The playground opened early", text: "It was meant to be finished in time for the first families. The builders' children found it first.", more: "There are two slides, a climbing frame and a bench in the shade. The surface is soft. We tested it by dropping an egg, which survived.", colour: "#ffd0c4", image: "1621003464605-d12c07691367" },
  { title: "Eighteen trees, one per house", text: "Each house gets a tree by the gate. You choose which: mango, jasmine or temple flower.", more: "Trees go in after the paving, so they are not run over by a cement truck. If yours does not take in the first year, we plant another.", colour: "#fbe3a8", image: "1772624343668-b12d2f348587" },
] as const;

function NewsPage() {
  return (
    <WillowCourtFrame solid>
      <main className="wilp-news">
        <h1>Lane news</h1>
        {NEWS.map((item) => (
          <article key={item.title} style={{ "--card": item.colour } as CSSProperties}>
            <div className="wilp-news-photo"><Image src={photo(item.image, 1400)} alt="" fill sizes="(min-width: 900px) 45vw, 100vw" className="smp-cover" /></div>
            <div><h2>{item.title}</h2><p>{item.text}</p><details><summary>Read the rest</summary><p>{item.more}</p></details></div>
          </article>
        ))}
      </main>
    </WillowCourtFrame>
  );
}

function ContactPage() {
  return (
    <WillowCourtFrame solid>
      <main className="wilp-contact">
        <div>
          <h1>Knock on any door.</h1>
          <p>We are at number 3 every Saturday and Sunday, ten to four. Bring the children and your list of questions.</p>
          <p>Living abroad? We will carry a phone through the house and let you do the pointing.</p>
          <div inert><svg viewBox="-6 66 920 280">{[0, 1, 2, 3, 4, 5, 6].map((index) => <House key={index} index={index} picked={index === 2} onPick={() => {}} />)}</svg></div>
        </div>
        <div id="enquire"><SampleEnquiryForm interests={IDS.map((id) => `${TYPES[id].name} home`)} /></div>
      </main>
    </WillowCourtFrame>
  );
}

export function WillowCourtPage({ page }: { page: SamplePageId<"willow-court"> }) {
  switch (page) {
    case "homes": return <HomesPage />;
    case "starter":
    case "family":
    case "corner": return <HomePage id={page} />;
    case "buying": return <BuyingPage />;
    case "neighbourhood": return <NeighbourhoodPage />;
    case "news": return <NewsPage />;
    case "contact": return <ContactPage />;
  }
}
