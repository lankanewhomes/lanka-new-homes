import type { KeyFeatureCategory } from "@/types";

// A Key Features line that only some floor plans have is stored with the types in its value ("Type C only", "Types B to G", "Types A, D and G"),
// e.g. Zion's "Drying Yard: Types B to G". On a project page it stays as written. On a floor plan page it answers for THAT plan: "Yes" or "No"
// (owner, 2026-12-10: "this is floor plan detail page, it needs to say yes or no"; then "if it doesn't have study room don't add study room"):
// a plan that has the feature shows "Yes"; a plan that does not have it does not show the line at all.
const TYPE_SCOPE = /^types?\s+([A-Z](?:\s*(?:,|and|&|to|–|-)\s*[A-Z])*)(?:\s+only)?$/i;

/** The set of type letters named in a scoped value, or null when the value is not a type scope. */
export function typeScopeLetters(value: string): Set<string> | null {
  const match = value.trim().match(TYPE_SCOPE);
  if (!match) return null;
  const parts = match[1].toUpperCase().split(/\s*(,|AND|&|TO|–|-)\s*/).filter(Boolean);
  const letters = new Set<string>();
  let rangeFrom: string | null = null;
  for (const part of parts) {
    if (part === "TO" || part === "–" || part === "-") { rangeFrom = [...letters].pop() ?? null; continue; }
    if (part === "," || part === "AND" || part === "&") continue;
    if (!/^[A-Z]$/.test(part)) return null;
    if (rangeFrom) {
      for (let code = rangeFrom.charCodeAt(0) + 1; code <= part.charCodeAt(0); code += 1) letters.add(String.fromCharCode(code));
      rangeFrom = null;
    } else {
      letters.add(part);
    }
  }
  return letters.size ? letters : null;
}

/** "Type C" or "Type C - 3 Bedroom" -> "C"; undefined when the plan name has no single type letter. */
export function planTypeLetter(planName: string): string | undefined {
  return planName.trim().match(/^type\s+([A-Z])\b/i)?.[1].toUpperCase();
}

export function scopeKeyFeaturesToPlan(unitFeatures: unknown, planName: string): unknown {
  const letter = planTypeLetter(planName);
  if (!letter || !Array.isArray(unitFeatures)) return unitFeatures;
  return (unitFeatures as KeyFeatureCategory[]).map((group) => ({
    ...group,
    items: (group.items ?? []).flatMap((item) => {
      const scope = typeScopeLetters(String(item.value ?? ""));
      if (!scope) return [item];
      return scope.has(letter) ? [{ ...item, value: "Yes" }] : [];
    }),
  }));
}

/** On the project (listing) page a plan-only line says plainly "Yes" — never which types ("Type C only", "Types B to G"); owner 2026-12-10. */
export function scopedValuesToYes(unitFeatures: unknown): unknown {
  if (!Array.isArray(unitFeatures)) return unitFeatures;
  return (unitFeatures as KeyFeatureCategory[]).map((group) => ({
    ...group,
    items: (group.items ?? []).map((item) => (typeScopeLetters(String(item.value ?? "")) ? { ...item, value: "Yes" } : item)),
  }));
}
