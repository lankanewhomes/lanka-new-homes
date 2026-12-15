import { describe, expect, it } from "vitest";
import { areaDescription, areaHeading, areaTitle, type AreaMetaInput } from "./area-meta";

const base: AreaMetaInput = { name: "Meegoda", city: "Meegoda", district: "Colombo District", homeCount: 0, plotCount: 4, lowestPerPerch: 450000, lowestHomePrice: 0, intro: "Meegoda is a town in the Homagama division. It sits on the Colombo-Awissawella road." };

describe("areaTitle", () => {
  it("is the area with the number of listings and no district", () => {
    expect(areaTitle(base)).toBe("Houses & Land for Sale in Meegoda (4)");
    expect(areaTitle({ ...base, homeCount: 1 })).toBe("Houses & Land for Sale in Meegoda (5)");
  });
  it("has no count when nothing is listed", () => {
    expect(areaTitle({ ...base, plotCount: 0 })).toBe("Houses & Land for Sale in Meegoda");
  });
  it("shortens a very long name to stay near 65 characters with the site name", () => {
    const title = areaTitle({ ...base, name: "Kirillawala Pahala Gonawala", plotCount: 12 });
    expect(title.length + " | LankaNewHomes".length).toBeLessThanOrEqual(65);
  });
});

describe("areaHeading", () => {
  it("adds the district without the word District, and never repeats the name", () => {
    expect(areaHeading(base)).toBe("Houses & Land for Sale in Meegoda, Colombo");
    expect(areaHeading({ ...base, district: undefined })).toBe("Houses & Land for Sale in Meegoda");
  });
});

describe("areaDescription", () => {
  it("opens with the district and the lowest price", () => {
    const text = areaDescription(base);
    expect(text.startsWith("Meegoda is in Colombo District. 4 land plots from Rs. 450,000 per perch")).toBe(true);
    expect(text.length).toBeLessThanOrEqual(160);
  });
  it("never ends mid-word with the intro cut", () => {
    expect(areaDescription({ ...base, intro: "x".repeat(400) }, 160).length).toBeLessThanOrEqual(161);
  });
});
