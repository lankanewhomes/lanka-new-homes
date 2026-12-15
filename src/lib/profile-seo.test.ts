import { describe, expect, it } from "vitest";
import { profileMeta, shortPlace, trimCompanyName } from "@/lib/profile-seo";

const base = { slug: "x", logo: "", description: "", location: "" };

describe("profile SEO helpers", () => {
  it("trims legal suffixes and finds the town in an address", () => {
    expect(trimCompanyName("Sanken Construction (Pvt) Ltd")).toBe("Sanken Construction");
    expect(trimCompanyName("Access Engineering PLC")).toBe("Access Engineering");
    expect(shortPlace("No. 295, Madampitiya Road, Colombo 14, Sri Lanka")).toBe("Colombo 14");
    expect(shortPlace("Colombo, Western Province")).toBe("Colombo");
  });

  it("keeps titles within 60 characters with the site suffix and descriptions within 155", () => {
    for (const name of ["Rush Lanka Group", "Nawaloka Construction Company (Pvt) Ltd", "Philip Weeraratne (PWA Architects)", "Global Housing & Real Estate"]) {
      for (const kind of ["developer", "construction-company", "architect"] as const) {
        const meta = profileMeta(kind, { ...base, name, location: "No. 1, Galle Road, Colombo 03, Sri Lanka", services: ["Building construction", "Roads and highways"] } as never, { projects: 12, lands: 3 });
        expect(meta.description.length).toBeLessThanOrEqual(155);
        if (trimCompanyName(name).length < 40) expect(meta.title.length + " | LankaNewHomes".length).toBeLessThanOrEqual(60);
      }
    }
  });
});
