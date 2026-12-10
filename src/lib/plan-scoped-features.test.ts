import { describe, expect, it } from "vitest";
import { planTypeLetter, scopeKeyFeaturesToPlan, typeScopeLetters } from "./plan-scoped-features";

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
  it("answers Yes or No for the plan", () => {
    const c = (scopeKeyFeaturesToPlan(features, "Type C") as typeof features)[0].items.map((i) => i.value);
    expect(c).toEqual(["Yes", "Yes", "Private balconies"]);
    const a = (scopeKeyFeaturesToPlan(features, "Type A") as typeof features)[0].items.map((i) => i.value);
    expect(a).toEqual(["No", "No", "Private balconies"]);
  });
  it("leaves plans without a type letter alone", () => {
    expect(scopeKeyFeaturesToPlan(features, "2BR - Unit 02")).toBe(features);
    expect(planTypeLetter("Type A - 3 Bedroom")).toBe("A");
  });
});
