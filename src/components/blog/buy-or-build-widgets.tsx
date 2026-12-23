"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./home-abroad-widgets.module.css";
import own from "./buy-or-build-widgets.module.css";

// Visual blocks for "Buy New or Build Your Own in Sri Lanka?" (article 2; owner 2026-12-17: charts and interactive parts so readers do not get bored).
// Land prices are LankaNewHomes listing data read on 22 December 2026: for each land project the lowest asking price per perch,
// then the median across projects in each district (only districts with 10 or more projects). The legal steps come from the
// Urban Development Authority Law s 8J and the UDA Planning and Development Regulations (regs 28, 82, 84). No construction cost
// figure is given anywhere: the estimator asks the reader for their own builder's quote.

/* ---------- 1. Which route suits you? ---------- */

type Answer = "a" | "b" | "c";
const QUESTIONS: { id: string; q: string; options: { id: Answer; label: string }[] }[] = [
  { id: "when", q: "When do you need the home?", options: [{ id: "a", label: "Within a year" }, { id: "b", label: "In one to three years" }, { id: "c", label: "No rush" }] },
  { id: "who", q: "Is there someone you trust in Sri Lanka to watch a building site every week?", options: [{ id: "a", label: "No" }, { id: "b", label: "Sometimes" }, { id: "c", label: "Yes" }] },
  { id: "design", q: "How much does your own design matter?", options: [{ id: "a", label: "Not much" }, { id: "b", label: "Some" }, { id: "c", label: "A lot" }] },
  { id: "land", q: "Do you already own land in Sri Lanka?", options: [{ id: "a", label: "No" }, { id: "b", label: "The family does" }, { id: "c", label: "Yes, with a clean title" }] },
];

const ROUTES = {
  ready: {
    title: "Buy a completed new home",
    why: "You need it soon and nobody can watch a site for you. You see exactly what you get, and you can move in once the deed is registered.",
    checks: ["Ask for the Certificate of Conformity before you pay", "Your own attorney checks the title and the deed", "For an apartment, check the condominium plan is registered"],
    link: { label: "Browse new homes", href: "/projects" },
  },
  plan: {
    title: "Buy new, before it is finished",
    why: "You have a little time and want a new home without running a site yourself. You often get a choice of unit and a payment plan.",
    checks: ["Pay by stages tied to visible progress", "Get the handover date and late-delivery terms in the agreement", "See the developer's finished projects first"],
    link: { label: "Browse homes under construction", href: "/projects" },
  },
  build: {
    title: "Build your own",
    why: "You have time, someone you trust on the ground and a clear idea of the home you want. It is the most work from abroad, but the home is yours from the first drawing.",
    checks: ["Clean title on the land first", "Approval before any work starts", "A Certificate of Conformity before you move in"],
    link: { label: "Browse land for sale", href: "/land" },
  },
} as const;

export function BuyBuildPicker() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const done = QUESTIONS.every((q) => answers[q.id]);
  const score = Object.values(answers).reduce((s, a) => s + (a === "a" ? 0 : a === "b" ? 1 : 2), 0);
  // 0-8 points: a "No" on a trusted person on the ground rules out building from abroad.
  const key: keyof typeof ROUTES = !done ? "ready" : answers.who === "a" ? (score >= 4 ? "plan" : "ready") : score >= 6 ? "build" : score >= 3 ? "plan" : "ready";
  const r = ROUTES[key];
  return (
    <div className={styles.box}>
      {QUESTIONS.map((q, i) => (
        <div key={q.id} className={own.qBlock}>
          <p className={styles.step}>
            <span className={styles.num}>{i + 1}</span> {q.q}
          </p>
          <div className={styles.options3} role="group" aria-label={q.q}>
            {q.options.map((o) => (
              <button key={o.id} type="button" className={styles.option} aria-pressed={answers[q.id] === o.id} onClick={() => setAnswers({ ...answers, [q.id]: o.id })}>
                <span className={styles.optionLabel}>{o.label}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className={styles.result} role="status" aria-live="polite">
        {done ? (
          <>
            <p className={styles.kicker}>Your best fit</p>
            <p className={styles.resultTitle}>{r.title}</p>
            <p className={own.resultWhy}>{r.why}</p>
            <p className={styles.kicker}>Check first</p>
            <ul className={styles.resultList}>
              {r.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <p className={styles.resultLinks}>
              <Link href={r.link.href}>{r.link.label}</Link>
            </p>
          </>
        ) : (
          <p className={styles.placeholder}>Answer all four questions to see your best fit.</p>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. Three routes side by side ---------- */

const COLUMNS = [
  {
    title: "Buy completed",
    steps: ["Choose the home and visit it, or send someone", "Your attorney checks the title and the Certificate of Conformity", "Sign and register the deed", "Move in"],
    gate: "Move in after the deed is registered",
  },
  {
    title: "Buy before it is finished",
    steps: ["Choose the project and the unit", "Sign an agreement with a payment plan", "Pay by stages as it is built", "Handover, deed and move in"],
    gate: "Wait for handover: get the date in writing",
  },
  {
    title: "Build your own",
    steps: ["Find land and check its title", "Design with an architect", "Get approval before any work (permit valid one year)", "Build, with someone checking the site", "Get the Certificate of Conformity, then move in"],
    gate: "No moving in before the Certificate of Conformity",
  },
];

export function RoutesCompare() {
  return (
    <figure className={styles.box} aria-label="Three routes to a new home, step by step">
      <div className={own.routes}>
        {COLUMNS.map((c) => (
          <div key={c.title} className={own.route}>
            <p className={own.routeTitle}>{c.title}</p>
            <ol className={own.routeSteps}>
              {c.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className={own.routeGate}>{c.gate}</p>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>More steps means more for someone in Sri Lanka to do while you are abroad. Permit and Certificate of Conformity: Urban Development Authority Law s 8J and Planning and Development Regulations 28, 82 and 84.</figcaption>
    </figure>
  );
}

/* ---------- 3. Land price per perch by district (our listings) ---------- */

export const LAND_MEDIANS = [
  { district: "Colombo", perch: 620000, projects: 113 },
  { district: "Gampaha", perch: 515000, projects: 46 },
  { district: "Galle", perch: 345000, projects: 19 },
  { district: "Kalutara", perch: 303750, projects: 22 },
  { district: "Kurunegala", perch: 225000, projects: 22 },
  { district: "Kandy", perch: 187500, projects: 12 },
];
const fmt = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-US")}`;
const fmtM = (n: number) => `Rs. ${(n / 1e6).toFixed(n >= 1e8 ? 0 : 1)} million`;

export function LandPriceChart() {
  const max = Math.max(...LAND_MEDIANS.map((d) => d.perch));
  return (
    <figure className={styles.box} aria-label="Typical asking price per perch of land by district on LankaNewHomes">
      <p className={own.chartTitle}>Typical asking price for one perch of land</p>
      <div className={own.bars}>
        {LAND_MEDIANS.map((d) => (
          <div key={d.district} className={own.barRow}>
            <span className={own.barLabel}>
              {d.district}
              <span className={own.barSub}>{d.projects} land projects</span>
            </span>
            <span className={own.barTrack}>
              <span className={own.bar} style={{ width: `${(d.perch / max) * 100}%` }} />
            </span>
            <span className={own.barValue}>{fmt(d.perch)}</span>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>LankaNewHomes listings on 22 December 2026: the lowest asking price per perch of each land project, then the middle value (median) for each district with 10 or more projects. Asking prices, not sale prices. A perch is about 25.3 square metres.</figcaption>
    </figure>
  );
}

/* ---------- 4. Work out your own number ---------- */

const MEDIAN_NEW_HOUSE = 65000000; // median starting price of new houses now selling on LankaNewHomes, 22 Dec 2026 (17 projects)

export function BuildCostEstimator() {
  const [district, setDistrict] = useState(LAND_MEDIANS[0].district);
  const [perchPrice, setPerchPrice] = useState(LAND_MEDIANS[0].perch);
  const [perches, setPerches] = useState(10);
  const [sqft, setSqft] = useState(2000);
  const [rate, setRate] = useState<number | "">("");
  const [buffer, setBuffer] = useState(10);
  const land = perchPrice * perches;
  const build = rate === "" ? 0 : rate * sqft;
  const extra = (land + build) * (buffer / 100);
  const total = land + build + extra;
  const parts = [
    { label: "Land", value: land, cls: own.segLand },
    { label: "Building", value: build, cls: own.segBuild },
    { label: "Your buffer", value: extra, cls: own.segBuffer },
  ];
  const scale = Math.max(total, MEDIAN_NEW_HOUSE);
  return (
    <div className={styles.box}>
      <div className={own.form}>
        <label className={own.field}>
          <span>District</span>
          <select
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              const d = LAND_MEDIANS.find((x) => x.district === e.target.value);
              if (d) setPerchPrice(d.perch);
            }}
          >
            {LAND_MEDIANS.map((d) => (
              <option key={d.district}>{d.district}</option>
            ))}
          </select>
        </label>
        <label className={own.field}>
          <span>Land price per perch (Rs.)</span>
          <input type="number" min={0} step={5000} value={perchPrice} onChange={(e) => setPerchPrice(Number(e.target.value) || 0)} />
        </label>
        <label className={own.field}>
          <span>Plot size (perches)</span>
          <input type="number" min={1} max={200} value={perches} onChange={(e) => setPerches(Number(e.target.value) || 0)} />
        </label>
        <label className={own.field}>
          <span>House size (sq ft)</span>
          <input type="number" min={100} step={100} value={sqft} onChange={(e) => setSqft(Number(e.target.value) || 0)} />
        </label>
        <label className={own.field}>
          <span>Your builder&apos;s quote per sq ft (Rs.)</span>
          <input type="number" min={0} step={500} placeholder="Ask two builders" value={rate} onChange={(e) => setRate(e.target.value === "" ? "" : Number(e.target.value))} />
        </label>
        <label className={own.field}>
          <span>Buffer for surprises: {buffer}%</span>
          <input type="range" min={0} max={30} value={buffer} onChange={(e) => setBuffer(Number(e.target.value))} />
        </label>
      </div>
      <div className={styles.result} role="status" aria-live="polite">
        <p className={styles.kicker}>Your estimate</p>
        <p className={styles.resultTitle}>{fmtM(total)}</p>
        <div className={own.stack} aria-hidden="true">
          {parts.map((p) => (p.value > 0 ? <span key={p.label} className={p.cls} style={{ width: `${(p.value / scale) * 100}%` }} /> : null))}
        </div>
        <div className={own.stackLegend}>
          {parts.map((p) => (
            <span key={p.label}>
              <i className={p.cls} /> {p.label}: {fmtM(p.value)}
            </span>
          ))}
        </div>
        <div className={own.compare}>
          <span className={own.compareLabel}>Typical new house now selling on LankaNewHomes</span>
          <span className={own.compareTrack}>
            <span className={own.compareBar} style={{ width: `${(MEDIAN_NEW_HOUSE / scale) * 100}%` }} />
          </span>
          <span className={own.compareValue}>{fmtM(MEDIAN_NEW_HOUSE)}</span>
        </div>
        {rate === "" ? <p className={own.hint}>Add your builder&apos;s quote per square foot to include the building. We do not guess it for you: ask at least two builders for a written quote.</p> : null}
        <p className={own.hint}>Not included: stamp duty, legal and notary fees, approval fees, the architect, connections for water and power, and furniture. The new house figure is the median starting price of 17 house projects listed on 22 December 2026, and includes the land.</p>
      </div>
    </div>
  );
}
