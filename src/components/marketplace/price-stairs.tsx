"use client";

import { useState } from "react";
import { compactLkr } from "@/lib/format";

// "Price by area" as a staircase column chart (owner, 2026-12-16): areas run left to right from the cheapest to the dearest starting price,
// column height = the "From" price. Tapping (or hovering) a column shows that area's details underneath. Every area's details stay in the
// HTML (hidden attribute) so search engines and screen readers still read them.
export type StairRow = { name: string; count: number; low: number; high: number; mid: number };

export function PriceStairs({ rows, areaNoun }: { rows: StairRow[]; areaNoun: string }) {
  const [active, setActive] = useState(0);
  const top = Math.max(...rows.map((row) => row.low), 1);

  return (
    <div className="pg-st">
      <div className="pg-st-scroll">
        <ul className="pg-st-chart" aria-label={`Lowest starting price in each ${areaNoun}`}>
          {rows.map((row, index) => (
            <li key={row.name} className="pg-st-col">
              <button
                type="button"
                className={`pg-st-btn${index === active ? " is-active" : ""}`}
                aria-pressed={index === active}
                aria-controls={`pg-st-detail-${index}`}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <span className="pg-st-plot" style={{ "--h": Math.max(row.low / top, 0.04) } as React.CSSProperties}>
                  <span className="pg-st-price">{compactLkr(row.low)}</span>
                  <span className="pg-st-bar" />
                </span>
                <span className="pg-st-name">{row.name}</span>
                <span className="pg-st-count">{row.count} {row.count === 1 ? "project" : "projects"}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {rows.map((row, index) => (
        <div key={row.name} id={`pg-st-detail-${index}`} className="pg-st-detail" hidden={index !== active} role="region" aria-label={`${row.name} prices`}>
          <div className="pg-st-detail-title">
            <h3>{row.name}</h3>
            <span>{row.count} {row.count === 1 ? "project" : "projects"}</span>
          </div>
          <dl className="pg-st-stats">
            <div><dt>From</dt><dd>{compactLkr(row.low)}</dd></div>
            <div><dt>{row.low === row.high ? "Price" : "Range"}</dt><dd>{row.low === row.high ? `Single price: ${compactLkr(row.low)}` : `${compactLkr(row.low)} to ${compactLkr(row.high)}`}</dd></div>
            <div><dt>Typical start</dt><dd>{compactLkr(row.mid)}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  );
}
