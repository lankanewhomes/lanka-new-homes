import { describe, expect, it } from "vitest";
import type { Developer } from "@/types";
import { withoutPrivateFields } from "./developer-public";

describe("withoutPrivateFields", () => {
  it("drops backend-only fields and keeps only the login account id", () => {
    const dev = { slug: "x", name: "X", phone: "011", contactLog: [{ summary: "private" }], lead_alerts: { email: "a@b.c" }, verified_email: "a@b.c", user: { id: 71, email: "a@b.c", sessions: [{ id: "s" }] } } as unknown as Developer;
    const out = withoutPrivateFields(dev) as unknown as Record<string, unknown>;
    expect(out.contactLog).toBeUndefined();
    expect(out.lead_alerts).toBeUndefined();
    expect(out.verified_email).toBeUndefined();
    expect(out.user).toBe(71);
    expect(out.phone).toBe("011");
    expect((dev as unknown as Record<string, unknown>).contactLog).toBeDefined(); // the stored record is not touched
  });
});

describe("listingWithoutPrivateFields", () => {
  it("cleans a populated developer inside a listing and leaves other fields alone", async () => {
    const { listingWithoutPrivateFields } = await import("./developer-public");
    const listing = { slug: "villa", name: "Villa", hotDeal: { enabled: false }, developer: { id: 23, slug: "m", name: "M", contactLog: [{ summary: "private" }], user: { id: 71, email: "a@b.c", collection: "users" } } };
    const out = listingWithoutPrivateFields(listing) as unknown as { developer: Record<string, unknown>; hotDeal: unknown };
    expect(out.developer.contactLog).toBeUndefined();
    expect(out.developer.user).toBe(71);
    expect(out.developer.name).toBe("M");
    expect(out.hotDeal).toEqual({ enabled: false });
  });
});

describe("listingWithoutPrivateFields: polymorphic seller", () => {
  it("cleans a populated seller of a land listing", async () => {
    const { listingWithoutPrivateFields } = await import("./developer-public");
    const land = { slug: "plot", seller: { relationTo: "developers", value: { slug: "s", name: "S", contactLog: [{ summary: "private" }], lead_alerts: { email: "a@b.c" } } } };
    const out = listingWithoutPrivateFields(land) as unknown as { seller: { relationTo: string; value: Record<string, unknown> } };
    expect(out.seller.relationTo).toBe("developers");
    expect(out.seller.value.contactLog).toBeUndefined();
    expect(out.seller.value.lead_alerts).toBeUndefined();
    expect(out.seller.value.name).toBe("S");
  });
});
