"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { PlanDrawing } from "../plan-drawing";
import { PLANS } from "../plans";
import { SampleEnquiryForm } from "../sample-enquiry-form";
import { samplePath } from "../sample-pages";
import { photo } from "../sample-themes";
import { AROUND, House, HOUSES, Monthly, QUESTIONS, RingMap, TYPES } from "./willow-court-data";
import { WillowCourtFrame } from "./willow-court-frame";


const PHOTOS = [
  { id: "1737898415581-7dea57a1905b", text: "Kitchen and dining, one room" },
  { id: "1687946803051-51da173a9f55", text: "The study, on a Saturday" },
  { id: "1682101282433-2869e63d74c7", text: "Two minutes from every door" },
] as const;

const STEPS = [["Reserve", "Pick a house and hold it with a booking deposit."], ["Sign", "One agreement, with every payment date on it."], ["Pay as it rises", "Each instalment follows a finished stage."], ["Move in", "We walk through it together, then hand you the keys."]] as const;

export function WillowCourtSite({ embedded = false }: { embedded?: boolean }) {
  const [picked, setPicked] = useState(2);
  const [asked, setAsked] = useState(false);
  const [upstairs, setUpstairs] = useState(false);
  const house = HOUSES[picked];
  const type = TYPES[house.type];
  return (
    <WillowCourtFrame embedded={embedded}>
      <main>
        <section className="wil-hero" id="street">
          <div className="wil-hero-copy">
            <h1>Pick a door.</h1>
            <p>Eighteen townhouses on one friendly lane in Kottawa. Here are the first nine. Tap a house to look inside.</p>
          </div>
          <div className="wil-street">
            <svg viewBox="0 0 1210 372" aria-label="The street, with nine houses to choose from">
              <circle cx="1080" cy="44" r="30" className="wil-sun" />
              {HOUSES.map((_, index) => index !== picked && <House key={index} index={index} picked={false} onPick={() => { setPicked(index); setAsked(true); }} />)}
              <House key={picked} index={picked} picked onPick={() => setAsked(true)} />
              <rect y="340" width="1210" height="32" className="wil-lane" />
              <path d="M0 356h1210" className="wil-lane-line" />
            </svg>
          </div>
          <div className="wil-pick" aria-live="polite">
            <p className="wil-pick-number" style={{ "--wall": house.wall } as CSSProperties}>{picked + 1}</p>
            <div><h2>{type.name} home</h2><p>{type.facts}</p></div>
            <p>{type.text}{house.taken ? " This one is sold, but there are others like it." : ""}</p>
            <Link href={samplePath("willow-court", type.slug)} className="wil-button">See inside</Link>
          </div>
        </section>

        <section className="wil-inside" id="inside">
          <div className="wil-inside-head">
            <h2>Inside the Family home.</h2>
            <div role="group" aria-label="Choose a floor" className="wil-toggle">
              <button type="button" aria-pressed={!upstairs} onClick={() => setUpstairs(false)}>Downstairs</button>
              <button type="button" aria-pressed={upstairs} onClick={() => setUpstairs(true)}>Upstairs</button>
            </div>
          </div>
          <PlanDrawing rooms={upstairs ? PLANS.townhouseUpper : PLANS.townhouseGround} label={upstairs ? "Upstairs floor plan" : "Downstairs floor plan"} />
          <div className="wil-photos">
            {PHOTOS.map((item) => <figure key={item.id} data-rv=""><div><Image src={photo(item.id, 1200)} alt="" fill sizes="(min-width: 900px) 33vw, 100vw" className="smp-cover" /></div><figcaption>{item.text}</figcaption></figure>)}
          </div>
        </section>

        <Monthly />

        <section className="wil-steps">
          <h2 data-rv="">Four steps from here to the keys.</h2>
          <ol>{STEPS.map(([title, text]) => <li key={title} data-rv=""><h3>{title}</h3><p>{text}</p></li>)}</ol>
          <p><Link href={samplePath("willow-court", "buying")} className="wil-more">See the payment dates and the papers</Link></p>
        </section>

        <section className="wil-around" id="around">
          <RingMap />
          <div>
            <h2 data-rv="">School is five minutes away. So is breakfast.</h2>
            <ul>{AROUND.map((place) => <li key={place.name} data-rv=""><span>{place.name}</span><strong>{place.minutes} min</strong></li>)}</ul>
          </div>
        </section>

        <section className="wil-questions" id="questions">
          <h2 data-rv="">Things families ask us.</h2>
          <div>{QUESTIONS.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>

        <section className="wil-enquire" id="enquire">
          <div>
            <h2>Come and see the lane.</h2>
            <p>Bring the children, there is a playground. Leave a number from any country and we will call to fix a time.</p>
          </div>
          <SampleEnquiryForm interests={Object.values(TYPES).map((item) => `${item.name} home`)} chosen={asked ? `number ${picked + 1}` : undefined} />
        </section>
      </main>
    </WillowCourtFrame>
  );
}
