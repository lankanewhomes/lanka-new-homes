import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({ supabaseAdmin: {} }));
vi.mock("@/lib/project-store", () => ({ getProjectsBySlugs: vi.fn() }));
vi.mock("@/lib/land-store", () => ({ getLandsBySlugs: vi.fn() }));

import { matchingSlugs } from "./postal-listings";

const rows = [
  { slug: "a", city: "Homagama", location: "High Level Road, Homagama" },
  { slug: "b", city: "Colombo 05", location: "Havelock Road, Colombo 5" },
  { slug: "c", city: "Galle", location: "Galle Road, Dehiwala" },
  { slug: "d", city: "Hokandara", location: "Hokandara, Colombo" },
];

describe("matchingSlugs", () => {
  it("matches the city or one whole part of the location", () => {
    expect(matchingSlugs(rows, "Homagama")).toEqual(["a"]);
    expect(matchingSlugs(rows, "Colombo")).toEqual(["d"]);
  });
  it("ignores a leading zero in a zone number", () => {
    expect(matchingSlugs(rows, "Colombo 5")).toEqual(["b"]);
    expect(matchingSlugs(rows, "Colombo 05")).toEqual(["b"]);
  });
  it("never matches part of a road name", () => {
    expect(matchingSlugs(rows, "Galle")).toEqual(["c"]);
    expect(matchingSlugs(rows, "Dehiwala")).toEqual(["c"]);
    expect(matchingSlugs(rows, "Road")).toEqual([]);
  });
});
