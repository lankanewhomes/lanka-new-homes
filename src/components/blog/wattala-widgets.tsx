"use client";

import { useState } from "react";
import styles from "./home-abroad-widgets.module.css";
import bars from "./buy-or-build-widgets.module.css";
import own from "./wattala-widgets.module.css";

// Visual blocks for "Why Is Wattala So Popular?" (owner keyword list 2026-12-28, "create some").
// Population: Department of Census and Statistics, censuses of 2001, 2012 and 2024, by Divisional Secretariat division (as tabulated on
// citypopulation.de). Route order: Colombo-Katunayake Expressway interchanges (New Kelani Bridge / Peliyagoda, Kerawalapitiya, Ja-Ela,
// Katunayake), as on our Wattala area page. Land prices: LankaNewHomes listings read 28 Dec 2026.

/* ---------- 1. Along the road to the airport ---------- */

const STOPS = [
  { name: "Colombo", note: "About 9 km south-west of Wattala" },
  { name: "Peliyagoda", note: "Expressway starts at the New Kelani Bridge" },
  { name: "Wattala", note: "On the A3 between Colombo and Negombo", here: true },
  { name: "Kerawala\u00ADpitiya", note: "Expressway interchange, in a suburb of Wattala" },
  { name: "Ja-Ela", note: "Expressway interchange" },
  { name: "Katunayake", note: "Bandaranaike International Airport" },
  { name: "Negombo", note: "Beach town at the end of the A3" },
];

export function WattalaRoute() {
  const [pick, setPick] = useState(2);
  return (
    <figure className={styles.box} aria-label="Wattala between Colombo and the airport">
      <ol className={own.route}>
        {STOPS.map((s, i) => (
          <li key={s.name}>
            <button type="button" className={own.stop} data-here={s.here ? "true" : "false"} aria-pressed={pick === i} onClick={() => setPick(i)}>
              <span className={own.dot} aria-hidden="true" />
              <span className={own.stopName}>{s.name}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className={own.stopNote} aria-live="polite">
        <strong>{STOPS[pick].name}:</strong> {STOPS[pick].note}
      </p>
      <figcaption className={styles.caption}>Order along the Colombo to Negombo corridor, not to scale. Tap a place to read about it.</figcaption>
    </figure>
  );
}

/* ---------- 2. Population, census by census ---------- */

const WATTALA = [
  { year: "2001", people: 160127 },
  { year: "2012", people: 175525 },
  { year: "2024", people: 182505 },
];
const GROWTH = [
  { area: "Biyagama", a: 186585, b: 207155 },
  { area: "Mahara", a: 207782, b: 223060 },
  { area: "Gampaha District", a: 2304833, b: 2436142 },
  { area: "Wattala", a: 175525, b: 182505 },
  { area: "Ja-Ela", a: 201521, b: 204806 },
  { area: "Kelaniya", a: 137339, b: 133755 },
  { area: "Negombo", a: 142136, b: 137952 },
];
const pct = (a: number, b: number) => ((b - a) / a) * 100;

export function WattalaPopulation() {
  const maxP = Math.max(...WATTALA.map((w) => w.people));
  const maxG = Math.max(...GROWTH.map((g) => Math.abs(pct(g.a, g.b))));
  return (
    <figure className={styles.box} aria-label="Population of the Wattala division in three censuses, and growth since 2012 compared with nearby divisions">
      <p className={bars.chartTitle}>People living in the Wattala division</p>
      <div className={bars.bars}>
        {WATTALA.map((w) => (
          <div key={w.year} className={bars.barRow}>
            <span className={bars.barLabel}>Census {w.year}</span>
            <span className={bars.barTrack}>
              <span className={own.barOrange} style={{ width: `${(w.people / maxP) * 100}%` }} />
            </span>
            <span className={bars.barValue}>{w.people.toLocaleString("en-US")}</span>
          </div>
        ))}
      </div>
      <p className={bars.chartTitle}>Change from 2012 to 2024</p>
      <div className={own.growth}>
        {GROWTH.map((g) => {
          const p = pct(g.a, g.b);
          return (
            <div key={g.area} className={own.gRow} data-here={g.area === "Wattala" ? "true" : "false"}>
              <span className={own.gLabel}>{g.area}</span>
              <span className={own.gTrack}>
                <span className={own.gNeg}>{p < 0 ? <span style={{ width: `${(-p / maxG) * 100}%` }} /> : null}</span>
                <span className={own.gPos}>{p >= 0 ? <span style={{ width: `${(p / maxG) * 100}%` }} /> : null}</span>
              </span>
              <span className={own.gValue}>
                {p >= 0 ? "+" : ""}
                {p.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className={styles.caption}>Department of Census and Statistics, censuses of 2001, 2012 and 2024, by Divisional Secretariat division. Wattala kept growing, more slowly than Biyagama and Mahara further inland, while Kelaniya and Negombo shrank.</figcaption>
    </figure>
  );
}

/* ---------- 3. Land prices: Wattala and around ---------- */

const PRICES = [
  { label: "Cazelle, Wattala", perch: 1850000, sub: "Land project on LankaNewHomes" },
  { label: "Selmorange, Wattala", perch: 650000, sub: "Land project on LankaNewHomes" },
  { label: "Colombo District", perch: 620000, sub: "Typical of 113 land projects" },
  { label: "Gampaha District", perch: 515000, sub: "Typical of 46 land projects" },
];

export function WattalaLandPrices() {
  const max = Math.max(...PRICES.map((p) => p.perch));
  return (
    <figure className={styles.box} aria-label="Asking price per perch in Wattala compared with the district typical prices">
      <p className={bars.chartTitle}>Asking price for one perch of land</p>
      <div className={bars.bars}>
        {PRICES.map((p) => (
          <div key={p.label} className={bars.barRow}>
            <span className={bars.barLabel}>
              {p.label}
              <span className={bars.barSub}>{p.sub}</span>
            </span>
            <span className={bars.barTrack}>
              <span className={p.label.includes("Wattala") ? own.barOrange : bars.bar} style={{ width: `${(p.perch / max) * 100}%` }} />
            </span>
            <span className={bars.barValue}>Rs. {p.perch.toLocaleString("en-US")}</span>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>LankaNewHomes listings, December 2026: the lowest asking price per perch of each Wattala land project, and the middle value (median) for each district. Asking prices, not sale prices. Only two Wattala land projects were listed, so treat them as examples, not an average.</figcaption>
    </figure>
  );
}
