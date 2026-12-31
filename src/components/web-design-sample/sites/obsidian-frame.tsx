"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./obsidian.css";

const PAGES = [["villas", "Villas"], ["architecture", "Architecture"], ["specification", "Specification"]] as const;

/** Header and footer around every Obsidian Villas page. */
export function ObsidianFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.obsidian} embedded={embedded} solid={solid}>
      <SampleHeader site="obsidian" brand="O" label="Obsidian Villas" pages={PAGES} cta="Visit" />
      {children}
      <footer className="obs-footer">
        <SampleFooterMenu site="obsidian" homes="Villas" />
        <p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
