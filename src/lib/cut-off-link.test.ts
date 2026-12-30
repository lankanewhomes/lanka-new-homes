import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({ supabaseAdmin: {} }));
import { pickCutOffTarget } from "./cut-off-link";

const projects = ["prime-kadawatha", "prime-villas-nugegoda", "rush-court-5-colombo-14", "rush-court-4-mount-lavinia"];

describe("pickCutOffTarget", () => {
  it("sends a link that fits one listing to that listing", () => {
    expect(pickCutOffTarget("rush-court-5-colombo", projects, "/projects")).toBe("/projects/rush-court-5-colombo-14");
    expect(pickCutOffTarget("luxora-", ["luxora-kiribathgoda"], "/land")).toBe("/land/luxora-kiribathgoda");
  });
  it("sends a link broken at a dash that fits several to the section", () => {
    expect(pickCutOffTarget("prime-", projects, "/projects")).toBe("/projects");
  });
  it("leaves unknown, short, ambiguous and odd slugs as not found", () => {
    expect(pickCutOffTarget("rupannew", projects, "/projects")).toBeNull();
    expect(pickCutOffTarget("rush-court", projects, "/projects")).toBeNull();
    expect(pickCutOffTarget("pri", projects, "/projects")).toBeNull();
    expect(pickCutOffTarget("prime%", projects, "/projects")).toBeNull();
  });
});
