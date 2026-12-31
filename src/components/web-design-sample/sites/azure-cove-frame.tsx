"use client";

import type { ReactNode } from "react";
import { SampleFooterMenu, SampleHeader, SampleShell } from "../sample-shell";
import { SAMPLE_NOTE, SAMPLE_THEMES } from "../sample-themes";
import "./azure-cove.css";

const PAGES = [["villas", "Villas"], ["life-here", "Life here"], ["owning", "Owning one"], ["gallery", "Gallery"]] as const;

/** Header and footer around every Azure Cove page. */
export function AzureCoveFrame({ embedded, solid, children }: { embedded?: boolean; solid?: boolean; children: ReactNode }) {
  return (
    <SampleShell theme={SAMPLE_THEMES.azureCove} embedded={embedded} solid={solid}>
      <SampleHeader site="azure-cove" brand="Azure Cove" label="Azure Cove" pages={PAGES} cta="Plan a visit" />
      {children}
      <footer className="azu-footer">
        <SampleFooterMenu site="azure-cove" homes="Villas" />
        <p>Azure Cove, Mirissa</p><p>{SAMPLE_NOTE}</p>
      </footer>
    </SampleShell>
  );
}
