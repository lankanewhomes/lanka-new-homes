import { describe, expect, it } from "vitest";
import { clipDescription } from "@/lib/seo";

describe("clipDescription", () => {
  it("leaves a short description alone", () => {
    expect(clipDescription("Short and fine.")).toBe("Short and fine.");
  });
  it("cuts at a full sentence when one fits, else at a word with an ellipsis, never past the limit", () => {
    const text = `${"Word ".repeat(20)}ends here. ${"More ".repeat(40)}`;
    expect(clipDescription(text, 155).length).toBeLessThanOrEqual(155);
    expect(clipDescription(text, 155).endsWith("here.")).toBe(true);
    const noStops = clipDescription("alpha ".repeat(60), 100);
    expect(noStops.length).toBeLessThanOrEqual(100);
    expect(noStops.endsWith("…")).toBe(true);
  });
});
