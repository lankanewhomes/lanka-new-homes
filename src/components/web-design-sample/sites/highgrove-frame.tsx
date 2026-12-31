"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./highgrove.css";

const PAGES = [["villas", "Villas"], ["estate", "The estate"], ["weekend", "A weekend"], ["getting-here", "Getting here"]] as const;

/** Header and footer around every Highgrove Estate page. */
export function HighgroveFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.highgrove} embedded={embedded} solid={solid}>
      <SampleHeader site="highgrove" brand="Highgrove" label="Highgrove Estate" pages={PAGES} cta="Come and stay" />
      {children}
      <footer className="hig-footer">
        <SampleFooterMenu site="highgrove" homes="Villas" />
        <p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
