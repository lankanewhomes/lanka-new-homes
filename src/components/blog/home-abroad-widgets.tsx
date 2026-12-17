"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import styles from "./home-abroad-widgets.module.css";

// Visual blocks for "Managing Your Sri Lanka Home from Abroad" (owner, 2026-12-17: "if you can do charts or something else to make it
// interesting. i dont want the reader to get bored"). Every number comes from the law texts the article cites: Prescription Ordinance
// ss 3-4, Apartment Ownership Law s 20J, Powers of Attorney Ordinance ss 3(1)(b) and 3C. Monsoon months are "about", as in the article.

/* ---------- 1. The clock that runs while you are away ---------- */

const CLOCK = [
  { days: 14, big: "14", unit: "days", title: "Unpaid apartment charge", text: "After a written demand, an unpaid contribution becomes a first charge on your unit, with a power of sale.", law: "Apartment Ownership Law, s 20J" },
  { days: 91, big: "3", unit: "months", title: "Register a power of attorney", text: "One signed outside Sri Lanka must be submitted to the Registrar General within three months.", law: "Powers of Attorney Ordinance, s 3(1)(b)" },
  { days: 365, big: "1", unit: "year", title: "Act if you are pushed out", text: "A possessory action must be brought within one year of the ouster.", law: "Prescription Ordinance, s 4" },
  { days: 1826, big: "5", unit: "years", title: "Power of attorney ends", text: "Unless it says otherwise or is revoked earlier, it lasts five years from signing.", law: "Powers of Attorney Ordinance, s 3C" },
  { days: 3652, big: "10", unit: "years", title: "Someone else can claim the land", text: "Undisturbed possession for ten years, without paying rent or admitting your right, can win in court.", law: "Prescription Ordinance, s 3" },
];

export function AbroadClock() {
  // Stretched (log) scale so 14 days and 10 years both fit on one line.
  const lo = Math.log10(10);
  const hi = Math.log10(3652);
  const pos = (d: number) => ((Math.log10(d) - lo) / (hi - lo)) * 100;
  return (
    <figure className={styles.box} aria-label="Five time limits for owners abroad">
      <div className={styles.scale} aria-hidden="true">
        <div className={styles.scaleLine} />
        {CLOCK.map((c) => (
          <span key={c.days} className={styles.scaleDot} style={{ left: `${pos(c.days)}%` }}>
            <span className={styles.scaleLabel}>
              {c.big} {c.unit}
            </span>
          </span>
        ))}
      </div>
      <ol className={styles.clockList}>
        {CLOCK.map((c) => (
          <li key={c.days} className={styles.clockItem}>
            <p className={styles.clockBig}>
              {c.big}
              <span className={styles.clockUnit}> {c.unit}</span>
            </p>
            <div>
              <p className={styles.clockTitle}>{c.title}</p>
              <p className={styles.clockText}>{c.text}</p>
              <p className={styles.clockLaw}>{c.law}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>The line is stretched so short and long periods fit. General information, not legal advice: ask your attorney-at-law.</figcaption>
    </figure>
  );
}

/* ---------- 2. Who should look after your home? ---------- */

type HomeKind = "house" | "apartment" | "land";
type RentPlan = "none" | "long" | "short";

const KINDS: { id: HomeKind; label: string; hint: string }[] = [
  { id: "house", label: "A house or villa", hint: "On its own land" },
  { id: "apartment", label: "An apartment", hint: "In a managed building" },
  { id: "land", label: "Bare land", hint: "No house on it yet" },
];

const PLANS: { id: RentPlan; label: string }[] = [
  { id: "none", label: "No, it stays empty or for family" },
  { id: "long", label: "Yes, to one long-term tenant" },
  { id: "short", label: "Yes, for short stays and holidays" },
];

function plan(kind: HomeKind, rent: RentPlan): { who: string; must: string[]; link: { label: string; href: string } } {
  if (kind === "land") {
    return {
      who: "A relative or a trusted person nearby who visits regularly",
      must: [
        "A fence and a board with your name",
        "A visit at least every few months, with dated photos",
        "A written agreement that names you as the owner, if anyone uses or farms the land",
        "The original deed in a bank locker or with your attorney",
      ],
      link: { label: "Before buying land in Sri Lanka", href: "/blog/before-buying-land-in-sri-lanka" },
    };
  }
  if (kind === "apartment") {
    const base = ["A standing payment for the monthly contribution to the Management Corporation", "Your own insurance for the contents and fittings"];
    if (rent === "none") return { who: "The building looks after the common areas. You need one person with a key for the inside", must: [...base, "Windows opened and taps run every week or two", "Dated photos every month"], link: { label: "Browse completed apartments", href: "/projects" } };
    if (rent === "long") return { who: "A relative or a property management company to collect rent and inspect", must: [...base, "A written lease, a deposit and a signed inventory with photos", "Your attorney's advice on which rent rules apply"], link: { label: "Investment property guide", href: "/guides/investment-property" } };
    return { who: "A property management company that handles guests, cleaning and keys", must: [...base, "The building's by-laws checked first: some limit short stays", "Registration with Sri Lanka Tourism before you list it"], link: { label: "Holiday homes guide", href: "/blog/best-places-to-buy-a-holiday-home-in-sri-lanka" } };
  }
  if (rent === "none") return { who: "A visiting or live-in caretaker, with one relative as backup", must: ["A signed caretaker agreement that names you as the owner", "A repair fund and a spending limit", "Checks before the big rains", "Dated photos every month"], link: { label: "Browse new homes", href: "/projects" } };
  if (rent === "long") return { who: "A relative or a property management company to collect rent and inspect", must: ["A written lease, a deposit and a signed inventory with photos", "Your attorney's advice on which rent rules apply", "A repair fund for the landlord's repairs", "An inspection every few months"], link: { label: "Investment property guide", href: "/guides/investment-property" } };
  return { who: "A property management company or a caretaker who can handle guests", must: ["Registration with Sri Lanka Tourism before you list it", "A cleaner and a key handover plan", "A repair fund, because guests wear a home faster", "Your tax adviser's advice in both countries"], link: { label: "Holiday homes guide", href: "/blog/best-places-to-buy-a-holiday-home-in-sri-lanka" } };
}

export function CarePicker() {
  const [kind, setKind] = useState<HomeKind | null>(null);
  const [rent, setRent] = useState<RentPlan | null>(null);
  const needRent = kind !== "land";
  const ready = kind && (!needRent || rent);
  const result = ready ? plan(kind, rent ?? "none") : null;
  return (
    <div className={styles.box}>
      <p className={styles.step}>
        <span className={styles.num}>1</span> What do you own?
      </p>
      <div className={styles.options3} role="group" aria-label="What do you own?">
        {KINDS.map((k) => (
          <button key={k.id} type="button" className={styles.option} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
            <span className={styles.optionLabel}>{k.label}</span>
            <span className={styles.optionHint}>{k.hint}</span>
          </button>
        ))}
      </div>
      {needRent ? (
        <>
          <p className={styles.step}>
            <span className={styles.num}>2</span> Will you rent it out?
          </p>
          <div className={styles.options3} role="group" aria-label="Will you rent it out?">
            {PLANS.map((p) => (
              <button key={p.id} type="button" className={styles.option} aria-pressed={rent === p.id} onClick={() => setRent(p.id)}>
                <span className={styles.optionLabel}>{p.label}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}
      <div className={styles.result} role="status" aria-live="polite">
        {result ? (
          <>
            <p className={styles.kicker}>Who to put in charge</p>
            <p className={styles.resultTitle}>{result.who}</p>
            <p className={styles.kicker}>Must haves</p>
            <ul className={styles.resultList}>
              {result.must.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <p className={styles.resultLinks}>
              <Link href={result.link.href}>{result.link.label}</Link>
            </p>
          </>
        ) : (
          <p className={styles.placeholder}>Answer {needRent ? "both questions" : "the question"} to see your set-up.</p>
        )}
      </div>
    </div>
  );
}

/* ---------- 3. A year of care ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// The four rainfall seasons as the Department of Census and Statistics lists them (Statistical Abstract 2024, chapter 1):
// south-west monsoon May-September, inter-monsoon October-November (the rainiest period for the island as a whole),
// north-east monsoon December-February, inter-monsoon March-April. Checks sit in the month before the big rains.
const ROWS: { label: string; months: number[]; kind: "rain" | "light" | "check" | "monthly"; note: string }[] = [
  { label: "South-west monsoon", months: [4, 5, 6, 7, 8], kind: "rain", note: "May to September" },
  { label: "Inter-monsoon rains", months: [9, 10], kind: "rain", note: "October to November, the rainiest period" },
  { label: "North-east monsoon", months: [11, 0, 1], kind: "rain", note: "December to February" },
  { label: "Inter-monsoon showers", months: [2, 3], kind: "light", note: "March to April" },
  { label: "Gutters, drains, roof, trees", months: [3, 8], kind: "check", note: "Before the big rains" },
  { label: "Termite check", months: [3, 8], kind: "check", note: "Twice a year" },
  { label: "Photos, airing, run the taps", months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], kind: "monthly", note: "Every month" },
];

export function CareCalendar() {
  return (
    <figure className={styles.box} aria-label="A year of care for a home in Sri Lanka">
      <div className={styles.calScroll}>
        <table className={styles.cal}>
          <thead>
            <tr>
              <th scope="col" className={styles.calRowHead}>
                <span className="sr-only">Job</span>
              </th>
              {MONTHS.map((m) => (
                <th key={m} scope="col" className={styles.calMonth}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label}>
                <th scope="row" className={styles.calRowHead}>
                  <span className={styles.calRowLabel}>{r.label}</span>
                  <span className={styles.calRowNote}>{r.note}</span>
                </th>
                {MONTHS.map((m, i) => {
                  const on = r.months.includes(i);
                  return (
                    <td key={m} className={on ? styles[`cal_${r.kind}`] : styles.calOff}>
                      <span className="sr-only">{on ? `${r.label} in ${m}` : ""}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}>
        <span><i className={styles.cal_rain} /> Monsoon or heavy rain</span>
        <span><i className={styles.cal_light} /> Showers</span>
        <span><i className={styles.cal_check} /> Check the house</span>
        <span><i className={styles.cal_monthly} /> Every month</span>
      </div>
      <div className={styles.rainBars}>
        <p className={styles.rainTitle}>And where you buy changes how much rain the house takes in a year</p>
        <div className={styles.rainRow}>
          <span className={styles.rainLabel}>Driest parts of the north-west and south-east</span>
          <span className={styles.rainTrack}><span className={styles.rainBar} style={{ width: "20%" }} /></span>
          <span className={styles.rainValue}>under 1,000 mm</span>
        </div>
        <div className={styles.rainRow}>
          <span className={styles.rainLabel}>Wettest places in Kegalle and Nuwara Eliya</span>
          <span className={styles.rainTrack}><span className={styles.rainBar} style={{ width: "100%" }} /></span>
          <span className={styles.rainValue}>over 5,000 mm</span>
        </div>
      </div>
      <figcaption className={styles.caption}>Seasons and yearly rainfall: Department of Census and Statistics, Statistical Abstract 2024. Rain varies by year and region, so treat the months as a guide.</figcaption>
    </figure>
  );
}

/* ---------- 4. Tick-off checklist before you fly back ---------- */

const FLYBACK = [
  "One person in charge, with a signed agreement that names you as the owner",
  "The original deed in a bank locker or with your attorney, and copies with you",
  "A registered power of attorney, only if someone must sign for you, and no wider than needed",
  "A Sri Lankan account with online banking, a repair fund and a spending limit",
  "Standing payments for electricity, water, council rates and any apartment contribution",
  "A written lease, inventory and Sri Lanka Tourism registration, if you rent it out",
  "A monthly photo or video check, and a second contact nearby",
];
const KEY = "lnh-flyback-checklist";

const EVT = "lnh-flyback-change";
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVT, cb);
  };
}
function readSaved(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
function save(next: boolean[] | null) {
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVT));
}

export function FlybackChecklist() {
  // Ticks live in localStorage; useSyncExternalStore keeps the server render (nothing ticked) and the browser in step.
  const raw = useSyncExternalStore(subscribe, readSaved, () => "");
  let done: boolean[] = FLYBACK.map(() => false);
  try {
    const saved = raw ? JSON.parse(raw) : null;
    if (Array.isArray(saved) && saved.length === FLYBACK.length) done = saved.map(Boolean);
  } catch {
    /* ignore */
  }
  const toggle = (i: number) => save(done.map((d, j) => (j === i ? !d : d)));
  const count = done.filter(Boolean).length;
  return (
    <div className={styles.box}>
      <div className={styles.progressHead}>
        <p className={styles.progressText} aria-live="polite">
          {count} of {FLYBACK.length} done
        </p>
        {count ? (
          <button type="button" className={styles.reset} onClick={() => save(null)}>
            Clear
          </button>
        ) : null}
      </div>
      <div className={styles.progressBar} aria-hidden="true">
        <span style={{ width: `${(count / FLYBACK.length) * 100}%` }} />
      </div>
      <ul className={styles.checkList}>
        {FLYBACK.map((item, i) => (
          <li key={item}>
            <label className={styles.checkItem} data-done={done[i] ? "true" : "false"}>
              <input type="checkbox" checked={done[i]} onChange={() => toggle(i)} />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      {count === FLYBACK.length ? <p className={styles.allDone}>All set. Your home is ready for you to fly back.</p> : <p className={styles.caption}>Your ticks stay on this device, so you can come back to the list.</p>}
    </div>
  );
}
