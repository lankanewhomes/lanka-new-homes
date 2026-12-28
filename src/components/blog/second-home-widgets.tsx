"use client";

import { useState } from "react";
import styles from "./home-abroad-widgets.module.css";
import bars from "./buy-or-build-widgets.module.css";
import own from "./second-home-widgets.module.css";

// Visual blocks for "Spend Every Summer in Sri Lanka: Is Owning a Second Home Worth It?" (article 4 of the owner's list; owner 2026-12-28 "create some").
// Seasons: Department of Census and Statistics, Statistical Abstract 2024 ch. 1 (south-west monsoon May-Sep, inter-monsoon Oct-Nov the rainiest,
// north-east monsoon Dec-Feb, inter-monsoon Mar-Apr), as already used in articles 5 and 6. Prices: LankaNewHomes listings read 28 Dec 2026,
// median starting price of published, unsold projects with a price (South coast 11, Negombo 6, Colombo 28). The calculator invents no costs:
// the reader types their own.

/* ---------- 1. When you visit, where is it drier? ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
type Season = { name: string; wet: string; drier: string; tip: string };
const SEASONS: Record<string, Season> = {
  ne: { name: "North-east monsoon", wet: "The north and the east", drier: "The south-west coast, Colombo and the south", tip: "A good time for a home on the south or west coast." },
  im1: { name: "Inter-monsoon showers", wet: "Showers in many areas, usually lighter", drier: "Most of the island between showers", tip: "A gentler time almost anywhere." },
  sw: { name: "South-west monsoon", wet: "The south-west coast and the hill slopes", drier: "The east coast and the north", tip: "A good time for a home on the east coast, such as around Trincomalee or Pasikudah." },
  im2: { name: "Inter-monsoon rains", wet: "Most of the island: for the island as a whole, the rainiest time of year", drier: "Nowhere reliably", tip: "Plan indoor time, and check how the roads and drains cope." },
};
const MONTH_SEASON = ["ne", "ne", "im1", "im1", "sw", "sw", "sw", "sw", "sw", "im2", "im2", "ne"];

export function VisitSeasonPicker() {
  const [m, setM] = useState<number | null>(null);
  const s = m === null ? null : SEASONS[MONTH_SEASON[m]];
  return (
    <div className={styles.box}>
      <p className={styles.step}>Which month do you usually visit?</p>
      <div className={own.months} role="group" aria-label="Month you visit">
        {MONTHS.map((name, i) => (
          <button key={name} type="button" className={own.month} data-season={MONTH_SEASON[i]} aria-pressed={m === i} onClick={() => setM(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className={styles.result} role="status" aria-live="polite">
        {s ? (
          <>
            <p className={styles.kicker}>{MONTHS[m!]}: {s.name}</p>
            <dl className={own.facts}>
              <dt>Wetter</dt>
              <dd>{s.wet}</dd>
              <dt>Usually drier</dt>
              <dd>{s.drier}</dd>
            </dl>
            <p className={own.tip}>{s.tip}</p>
          </>
        ) : (
          <p className={styles.placeholder}>Pick a month to see which side of the island is usually drier.</p>
        )}
      </div>
      <p className={styles.caption}>Seasons from the Department of Census and Statistics, Statistical Abstract 2024. Weather varies from year to year.</p>
    </div>
  );
}

/* ---------- 2. What a new holiday home costs, by area ---------- */

const AREAS = [
  { area: "South coast", price: 36000000, projects: 11, note: "Kalutara to Talpe, incl. Hikkaduwa and Weligama" },
  { area: "Negombo", price: 57000000, projects: 6, note: "Near the airport" },
  { area: "Colombo", price: 71500000, projects: 28, note: "For comparison" },
];
const fmtM = (n: number) => (n >= 1e6 ? `Rs. ${(n / 1e6).toFixed(1)} million` : `Rs. ${Math.round(n).toLocaleString("en-US")}`);

export function HolidayPriceChart() {
  const max = Math.max(...AREAS.map((a) => a.price));
  return (
    <figure className={styles.box} aria-label="Typical starting price of a new home by area on LankaNewHomes">
      <p className={bars.chartTitle}>Typical starting price of a new home</p>
      <div className={bars.bars}>
        {AREAS.map((a) => (
          <div key={a.area} className={bars.barRow}>
            <span className={bars.barLabel}>
              {a.area}
              <span className={bars.barSub}>
                {a.projects} projects. {a.note}
              </span>
            </span>
            <span className={bars.barTrack}>
              <span className={own.barOrange} style={{ width: `${(a.price / max) * 100}%` }} />
            </span>
            <span className={bars.barValue}>{fmtM(a.price)}</span>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>LankaNewHomes listings on 28 December 2026: the middle value (median) of the lowest advertised price of each new project still selling, houses and apartments together. Asking prices, not sale prices.</figcaption>
    </figure>
  );
}

/* ---------- 3. Own or stay: your numbers ---------- */

const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v) || 0));

export function OwnOrStayCalculator() {
  const [weeks, setWeeks] = useState(6);
  const [running, setRunning] = useState("");
  const [nightly, setNightly] = useState("");
  const [rentIn, setRentIn] = useState("");
  const runYear = num(running);
  const incomeYear = num(rentIn);
  const ownYear = Math.max(0, runYear - incomeYear);
  const stayYear = num(nightly) * 7 * weeks;
  const perWeek = weeks ? ownYear / weeks : 0;
  const ready = running !== "" && nightly !== "";
  const scale = Math.max(ownYear, stayYear, 1);
  return (
    <div className={styles.box}>
      <div className={bars.form}>
        <label className={bars.field}>
          <span>Weeks a year you would stay: {weeks}</span>
          <input type="range" min={1} max={26} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} />
        </label>
        <label className={bars.field}>
          <span>What you pay a night for a place now (Rs.)</span>
          <input type="number" min={0} step={1000} placeholder="Hotel, villa or family flat" value={nightly} onChange={(e) => setNightly(e.target.value)} />
        </label>
        <label className={bars.field}>
          <span>Yearly cost to run the home (Rs.)</span>
          <input type="number" min={0} step={10000} placeholder="Caretaker, bills, repairs, service charge" value={running} onChange={(e) => setRunning(e.target.value)} />
        </label>
        <label className={bars.field}>
          <span>Rent you would earn while away, a year (Rs.)</span>
          <input type="number" min={0} step={10000} placeholder="0 if you will not rent it out" value={rentIn} onChange={(e) => setRentIn(e.target.value)} />
        </label>
      </div>

      <div className={own.year} aria-label={`${weeks} of 52 weeks used`}>
        {Array.from({ length: 52 }, (_, i) => (
          <span key={i} data-used={i < weeks ? "true" : "false"} />
        ))}
      </div>
      <p className={styles.caption}>
        You would use the home {weeks} of 52 weeks. For the other {52 - weeks}, it needs someone to look after it.
      </p>

      <div className={styles.result} role="status" aria-live="polite">
        {ready ? (
          <>
            <p className={styles.kicker}>Each year</p>
            <div className={own.compare}>
              <span className={own.cLabel}>Owning (running cost less rent)</span>
              <span className={own.cTrack}>
                <span className={own.cOwn} style={{ width: `${(ownYear / scale) * 100}%` }} />
              </span>
              <span className={own.cValue}>{fmtM(ownYear)}</span>
              <span className={own.cLabel}>Staying elsewhere for {weeks} weeks</span>
              <span className={own.cTrack}>
                <span className={own.cStay} style={{ width: `${(stayYear / scale) * 100}%` }} />
              </span>
              <span className={own.cValue}>{fmtM(stayYear)}</span>
            </div>
            <p className={own.tip}>
              Owning costs about {fmtM(perWeek)} for each week you are there, before the price of the home itself.
              {ownYear < stayYear ? " On these numbers, owning costs less each year than staying elsewhere." : " On these numbers, staying elsewhere costs less each year."}
            </p>
          </>
        ) : (
          <p className={styles.placeholder}>Add what you pay a night now and the yearly running cost to compare.</p>
        )}
        <p className={own.small}>Not included: the price of the home, what that money could earn elsewhere, stamp duty and legal fees, and any tax on rent. Ask your accountant about tax.</p>
      </div>
    </div>
  );
}
