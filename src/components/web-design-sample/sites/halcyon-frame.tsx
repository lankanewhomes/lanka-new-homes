"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./halcyon.css";

const PAGES = [["villas", "Villas"], ["availability", "Availability"], ["garden", "The garden"], ["location", "Location"]] as const;

/** Header and footer around every Halcyon Residences page. */
export function HalcyonFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.halcyon} embedded={embedded} solid={solid}>
      <SampleHeader site="halcyon" brand="Halcyon" label="Halcyon Residences" pages={PAGES} cta="Arrange a visit" />
      {children}
      <footer className="hal-footer">
        <SampleFooterMenu site="halcyon" homes="Villas" />
        <p className="hal-wordmark" aria-hidden="true">Halcyon</p>
        <p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
