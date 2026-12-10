import { describe, expect, it } from "vitest";
import { planTypeLetter, scopeKeyFeaturesToPlan, scopedValuesToYes, typeScopeLetters } from "./plan-scoped-features";

describe("typeScopeLetters", () => {
  it("reads single types, lists and ranges", () => {
    expect([...typeScopeLetters("Type C only")!]).toEqual(["C"]);
    expect([...typeScopeLetters("Types B to G")!]).toEqual(["B", "C", "D", "E", "F", "G"]);
    expect([...typeScopeLetters("Types A, D and G")!]).toEqual(["A", "D", "G"]);
  });
  it("ignores ordinary values", () => {
    expect(typeScopeLetters("Private balconies in all apartments")).toBeNull();
    expect(typeScopeLetters("Available")).toBeNull();
  });
});

describe("scopeKeyFeaturesToPlan", () => {
  const features = [{ key: "x", label: "Layout & Space", items: [{ field: "Study Room", value: "Type C only" }, { field: "Drying Yard", value: "Types B to G" }, { field: "Balcony", value: "Private balconies" }] }];
  it("shows Yes where the plan has it and hides the line where it does not", () => {
    const c = (scopeKeyFeaturesToPlan(features, "Type C") as typeof features)[0].items.map((i) => [i.field, i.value]);
    expect(c).toEqual([["Study Room", "Yes"], ["Drying Yard", "Yes"], ["Balcony", "Private balconies"]]);
    const a = (scopeKeyFeaturesToPlan(features, "Type A") as typeof features)[0].items.map((i) => [i.field, i.value]);
    expect(a).toEqual([["Balcony", "Private balconies"]]);
  });
  it("leaves plans without a type letter alone", () => {
    expect(scopeKeyFeaturesToPlan(features, "2BR - Unit 02")).toBe(features);
    expect(planTypeLetter("Type A - 3 Bedroom")).toBe("A");
  });
});

describe("scopedValuesToYes", () => {
  it("says just Yes on the listing page, never which types", () => {
    const out = (scopedValuesToYes([{ key: "x", label: "L", items: [{ field: "Study Room", value: "Type C only" }, { field: "Drying Yard", value: "Types B to G" }, { field: "Balcony", value: "Private balconies" }] }]) as { items: { value: string }[] }[])[0].items.map((i) => i.value);
    expect(out).toEqual(["Yes", "Yes", "Private balconies"]);
  });
});
