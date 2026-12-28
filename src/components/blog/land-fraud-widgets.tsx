"use client";

import { useState } from "react";
import styles from "./home-abroad-widgets.module.css";
import own from "./land-fraud-widgets.module.css";

// Visual blocks for "How to Avoid Land Fraud in Sri Lanka" (owner 2026-12-28: "create some" from the keyword list).
// Facts: News 1st, 17 March 2019, quoting the Registrar General (40 to 50% of land deeds forged); Registrar General's Department
// pages on online deed and extract copies and on title registration; Registration of Documents Ordinance ss 7 and 32 (caveats);
// Registration of Title Act ss 37 to 39; Prevention of Frauds Ordinance s 2. No figure here is our own estimate.

/* ---------- 1. The scale of the problem ---------- */

export function ForgedDeedsStat() {
  return (
    <figure className={styles.box} aria-label="Four to five in every ten land deeds forged, according to the Registrar General in 2019">
      <div className={own.deeds} aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={own.deed} data-kind={i < 4 ? "forged" : i === 4 ? "maybe" : "ok"}>
            <svg viewBox="0 0 24 30" width="100%" height="100%">
              <path d="M2 2h14l6 6v20H2z" fill="currentColor" />
              <path d="M6 13h12M6 17h12M6 21h8" stroke="#fff" strokeWidth="1.6" />
            </svg>
          </span>
        ))}
      </div>
      <p className={own.statLine}>
        <strong>4 to 5 in every 10</strong> land deeds in Sri Lanka are forged, the Registrar General&apos;s Department said in 2019.
      </p>
      <div className={own.statLegend}>
        <span>
          <i data-kind="forged" /> Forged
        </span>
        <span>
          <i data-kind="maybe" /> Up to 5 in 10
        </span>
        <span>
          <i data-kind="ok" /> Genuine
        </span>
      </div>
      <figcaption className={styles.caption}>Source: the Registrar General, quoted by News 1st on 17 March 2019. The department planned to computerise land deed data as a solution.</figcaption>
    </figure>
  );
}

/* ---------- 2. Red flag checker ---------- */

const FLAGS = [
  { text: "The price is far below other land nearby", tip: "Compare it with similar plots on LankaNewHomes before you talk money." },
  { text: "The seller wants a deposit before your lawyer has seen the deed", tip: "Pay nothing until your own attorney has checked the extracts." },
  { text: "The seller says their notary will handle everything", tip: "Use your own attorney-at-law, one the seller did not choose." },
  { text: "The seller cannot show the original deed, only a photocopy", tip: "Ask for the original and check it against a certified copy from the Land Registry." },
  { text: "The person selling is not the owner named on the deed", tip: "Ask for a registered power of attorney and check it at the Land Registry too." },
  { text: "You are pushed to sign or pay quickly, for example 'another buyer is waiting'", tip: "A genuine seller can wait one week for a title check." },
  { text: "Payment is asked in cash or to a personal account in another name", tip: "Pay from a bank account to the owner named on the deed, so there is a record." },
  { text: "Nobody can show you the boundaries on the ground", tip: "Ask for the survey plan and walk the boundary stones with a licensed surveyor." },
];

export function RedFlagChecker() {
  const [on, setOn] = useState<boolean[]>(() => FLAGS.map(() => false));
  const count = on.filter(Boolean).length;
  const level = count === 0 ? "none" : count <= 2 ? "some" : "many";
  return (
    <div className={styles.box}>
      <p className={styles.step}>Tick anything that has happened with the land you are looking at.</p>
      <ul className={styles.checkList}>
        {FLAGS.map((f, i) => (
          <li key={f.text}>
            <label className={styles.checkItem} data-done={on[i] ? "true" : "false"}>
              <input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((v, j) => (j === i ? !v : v)))} />
              <span>{f.text}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className={own.verdict} data-level={level} role="status" aria-live="polite">
        <p className={styles.kicker}>{count} of {FLAGS.length} warning signs</p>
        <p className={styles.resultTitle}>{level === "none" ? "No warning signs yet. Still do every check below." : level === "some" ? "Slow down. Do every check before you pay anything." : "Stop. Do not pay until your own attorney has checked everything."}</p>
        {count ? (
          <ul className={styles.resultList}>
            {FLAGS.map((f, i) => (on[i] ? <li key={f.text}>{f.tip}</li> : null))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- 3. The checks, in order ---------- */

const CHECKS = [
  { who: "You", what: "Ask the seller for copies of the deed, the survey plan and their ID", why: "So your lawyer knows which land and which folio to search." },
  { who: "Your attorney", what: "Get certified extracts from the Land Registry", why: "The extract shows every registered deed for that land, so a missing or out-of-order sale stands out. Copies can be requested online." },
  { who: "Your attorney", what: "Compare each deed in the chain with the extract", why: "Names, deed numbers, notaries and the land description must match from one owner to the next." },
  { who: "Licensed surveyor", what: "Check the survey plan and the boundaries on the ground", why: "The land you walk must be the land in the deed." },
  { who: "Your attorney", what: "If the land is under title registration, get the Certificate of Title", why: "Under the Registration of Title Act it is conclusive evidence of the title (section 37)." },
  { who: "Notary and Land Registry", what: "Sign the deed before a notary and register it fast", why: "An unregistered deed can lose to a later registered one (section 7 of the Registration of Documents Ordinance)." },
];

export function CheckSteps() {
  return (
    <figure className={styles.box} aria-label="Land title checks in order">
      <ol className={own.steps}>
        {CHECKS.map((c, i) => (
          <li key={c.what} className={own.stepItem}>
            <span className={own.stepNum}>{i + 1}</span>
            <div>
              <p className={own.stepWho}>{c.who}</p>
              <p className={own.stepWhat}>{c.what}</p>
              <p className={own.stepWhy}>{c.why}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>General information, not legal advice. Your attorney may add more checks for your land.</figcaption>
    </figure>
  );
}

/* ---------- 4. Deeds or title: which system is your land in? ---------- */

const SYSTEMS = [
  {
    name: "Registered deeds",
    law: "Registration of Documents Ordinance",
    rows: [
      "Ownership is shown by a chain of deeds, one sale after another",
      "Your lawyer traces the chain through the Land Registry extracts",
      "Registering a deed gives it priority, but fraud defeats that priority (section 7(2))",
      "Registering a deed does not by itself prove the deed is genuine",
    ],
  },
  {
    name: "Registered title (Bim Saviya)",
    law: "Registration of Title Act, No. 21 of 1998",
    rows: [
      "Ownership is recorded under a unique number, with a cadastral map",
      "The Certificate of Title is conclusive evidence of the title (section 37)",
      "Every sale must go through the title register, or it is void (section 39)",
      "Backed by a state guarantee and a Title Insurance Fund",
    ],
  },
];

export function DeedOrTitle() {
  return (
    <figure className={styles.box} aria-label="Registered deeds compared with registered title">
      <div className={own.systems}>
        {SYSTEMS.map((s) => (
          <div key={s.name} className={own.system}>
            <p className={own.systemName}>{s.name}</p>
            <p className={own.systemLaw}>{s.law}</p>
            <ul className={own.systemRows}>
              {s.rows.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className={styles.caption}>Ask your attorney which system your land is in. Title registration runs in listed Land Registry offices, including Homagama, Delkanda, Gampaha, Negombo, Kandy, Galle and Kalutara.</figcaption>
    </figure>
  );
}
