"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./willow-court.css";

const PAGES = [["homes", "Homes"], ["buying", "Buying"], ["neighbourhood", "Neighbourhood"], ["news", "Lane news"]] as const;

/** Header and footer around every Willow Court page. */
export function WillowCourtFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.willowCourt} embedded={embedded} solid={solid}>
      <SampleHeader site="willow-court" brand="Willow Court" label="Willow Court" pages={PAGES} cta="Visit us" />
      {children}
      <footer className="wil-footer">
        <SampleFooterMenu site="willow-court" homes="Homes" />
        <p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
