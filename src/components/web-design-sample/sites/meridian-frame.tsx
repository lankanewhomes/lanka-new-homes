"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./meridian.css";

const PAGES = [["homes", "Homes"], ["building", "The building"], ["progress", "Progress"], ["city", "The city"]] as const;

/** Header and footer around every Meridian Heights page. */
export function MeridianFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.meridian} embedded={embedded} solid={solid}>
      <SampleHeader site="meridian" brand={<>Meridian<br />Heights</>} label="Meridian Heights" pages={PAGES} cta="Book a viewing" />
      {children}
      <footer className="mer-footer">
        <SampleFooterMenu site="meridian" homes="Homes" />
        <p>Meridian Heights, Rajagiriya</p><p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
