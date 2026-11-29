import { describe, expect, it } from "vitest";
import { creditsFeaturedLead } from "./featured-track";

describe("crediting an enquiry to a Featured click", () => {
  const ref = { projectSlug: "villa-senehasa", developer: "maison-ceylon" };

  it("no Featured click, no credit", () => {
    expect(creditsFeaturedLead(null, { projectSlug: "villa-senehasa", developerSlug: "maison-ceylon" })).toBe(false);
  });
  it("an enquiry on the clicked project is credited", () => {
    expect(creditsFeaturedLead(ref, { projectSlug: "villa-senehasa", developerSlug: "maison-ceylon" })).toBe(true);
  });
  it("an enquiry on another project of the same developer is credited", () => {
    expect(creditsFeaturedLead(ref, { projectSlug: "villa-sahana", developerSlug: "maison-ceylon" })).toBe(true);
  });
  it("an enquiry on another developer's listing is not credited", () => {
    expect(creditsFeaturedLead(ref, { projectSlug: "ocean-breeze-galle", developerSlug: "global-housing-and-real-estate" })).toBe(false);
  });
});
