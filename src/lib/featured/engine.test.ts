import { describe, expect, it } from "vitest";
import type { Project } from "@/types";
import { MAX_PINNED_PER_PAGE } from "./config";
import { eliteHeroPackages, eliteNewsletterFeature, matchesLocation, matchesType, orderFeatured, rotateFairly, selectFeatured, sellingLine, websiteLinkFor, websiteUrl } from "./engine";
import type { FeaturedItem, FeaturedState } from "./types";

const NOW = new Date("2026-11-20T10:00:00Z");
const project = (slug: string, developerSlug: string, over: Partial<Project> = {}) =>
  ({ slug, name: slug, developerSlug, developerName: developerSlug, location: "Rajagiriya", city: "Colombo", district: "Colombo", neighborhood: "", type: "Apartments", isPublished: true, ...over }) as Project;

const projects = [
  project("a1", "a"), project("a2", "a"), project("a3", "a"),
  project("b1", "b"), project("c1", "c", { city: "Kandy", location: "Kandy", district: "Kandy" }),
  project("d1", "d", { type: "Villas" }), project("e1", "e"),
];
const pkg = (id: string, developerSlug: string, tier: "featured" | "premium" | "elite", slugs: string[], over = {}) => ({ id, developerSlug, tier, startDate: "2026-11-01", endDate: "2026-11-30", slots: slugs.length, projectSlugs: slugs, ...over });
const state = (packages: FeaturedState["packages"]): FeaturedState => ({ packages, bookings: [], demo: false });

describe("matching", () => {
  it("matches a place by location, city or district, not by substring of another word", () => {
    expect(matchesLocation(projects[0], "Colombo")).toBe(true);
    expect(matchesLocation(projects[0], "Rajagiriya")).toBe(true);
    expect(matchesLocation(projects[4], "Colombo")).toBe(false);
    expect(matchesLocation(project("x", "x", { location: "Colombo 5", city: "Colombo" }), "Colombo")).toBe(true);
  });
  it("treats apartments and condominiums as the same buyer intent but not villas", () => {
    expect(matchesType(project("x", "x", { type: "Condominium" }), "Apartments")).toBe(true);
    expect(matchesType(project("x", "x", { type: "Villas" }), "Apartments")).toBe(false);
  });
});

describe("selectFeatured", () => {
  const s = state([pkg("p1", "a", "featured", ["a1"]), pkg("p2", "b", "premium", ["b1"]), pkg("p3", "e", "elite", ["e1"]), pkg("p4", "c", "premium", ["c1"]), pkg("p5", "d", "premium", ["d1"])]);

  it("orders elite, then premium, then featured", () => {
    const out = selectFeatured(s, projects, "results-inline", { location: "Colombo", now: NOW }).map((i) => i.tier);
    expect(out).toEqual(["elite", "premium", "premium", "featured"]);
  });
  it("only shows projects that match the page", () => {
    const slugs = selectFeatured(s, projects, "results-inline", { location: "Colombo", type: "Apartments", now: NOW }).map((i) => i.project.slug);
    expect(slugs).not.toContain("c1");
    expect(slugs).not.toContain("d1");
  });
  it("gates placements by tier: a Featured package cannot be pinned at the top", () => {
    const slugs = selectFeatured(s, projects, "results-top", { location: "Colombo", now: NOW }).map((i) => i.project.slug);
    expect(slugs).not.toContain("a1");
    expect(slugs).toContain("b1");
  });
  it("caps pinned results at 3", () => {
    const many = state([pkg("p", "a", "elite", ["a1", "a2", "a3"]), pkg("q", "b", "premium", ["b1"]), pkg("r", "e", "premium", ["e1"])]);
    expect(selectFeatured(many, projects, "results-top", { now: NOW, limit: 10 }).length).toBe(MAX_PINNED_PER_PAGE);
  });
  it("ignores expired and not-yet-started packages", () => {
    const old = state([pkg("p", "a", "elite", ["a1"], { endDate: "2026-10-31" }), pkg("q", "b", "elite", ["b1"], { startDate: "2026-12-01" })]);
    expect(selectFeatured(old, projects, "results-inline", { now: NOW })).toEqual([]);
  });
  it("only fills as many slots as the package has", () => {
    const one = state([pkg("p", "a", "featured", ["a1", "a2"], { slots: 1 })]);
    expect(selectFeatured(one, projects, "results-inline", { now: NOW }).map((i) => i.project.slug)).toEqual(["a1"]);
  });
  it("never lists the page's own project", () => {
    expect(selectFeatured(s, projects, "project-similar", { now: NOW, projectSlug: "e1" }).map((i) => i.project.slug)).not.toContain("e1");
  });
  it("makes an Elite developer's own pages competitor-free", () => {
    const out = selectFeatured(s, projects, "project-similar", { now: NOW, projectSlug: "e1", developerSlug: "e" });
    expect(out).toEqual([]);
    const own = state([pkg("p", "e", "elite", ["e1", "a1"]), pkg("q", "b", "premium", ["b1"])]);
    expect(selectFeatured(own, projects, "project-similar", { now: NOW, projectSlug: "e1", developerSlug: "e" }).every((i) => i.developerSlug === "e")).toBe(true);
  });
  it("returns nothing when nothing is booked, so the slot renders nothing", () => {
    expect(selectFeatured(state([]), projects, "results-top", { now: NOW })).toEqual([]);
  });
});

describe("rotation", () => {
  const items: FeaturedItem[] = ["a1", "a2", "a3", "b1", "e1"].map((slug) => {
    const p = projects.find((x) => x.slug === slug)!;
    return { project: p, tier: "premium", packageId: p.developerSlug, developerSlug: p.developerSlug };
  });
  it("lets every developer take a turn before any developer gets a second spot", () => {
    const first3 = rotateFairly(items, 0).slice(0, 3).map((i) => i.developerSlug);
    expect(new Set(first3).size).toBe(3);
  });
  it("gives each developer the first place over time", () => {
    const firsts = new Set([0, 1, 2].map((bucket) => rotateFairly(items, bucket)[0].developerSlug));
    expect(firsts.size).toBe(3);
  });
  it("is stable for the same hour", () => {
    expect(orderFeatured(items, NOW, "x").map((i) => i.project.slug)).toEqual(orderFeatured(items, NOW, "x").map((i) => i.project.slug));
  });
});

describe("elite hero week", () => {
  it("an elite package is on the hero in exactly one week of the month", () => {
    const s = state([pkg("elite-1", "a", "elite", ["a1"])]);
    const weeks = [1, 8, 15, 22].filter((day) => eliteHeroPackages(s, new Date(Date.UTC(2026, 10, day))).length === 1);
    expect(weeks.length).toBe(1);
  });
});

describe("pinning a featured project on a page that lists it", () => {
  // d1 is a villa in Colombo, c1 an apartment in Kandy; the page is "apartments in Colombo".
  const s = state([pkg("p5", "d", "premium", ["d1"]), pkg("p4", "c", "premium", ["c1"])]);
  const page = { type: "Apartments", location: "Colombo", now: NOW };
  it("a villa is not pinned on an apartments page that does not list it", () => {
    expect(selectFeatured(s, projects, "results-top", page).map((item) => item.project.slug)).toEqual([]);
  });
  it("it is pinned when the page lists it itself, and projects the page does not list still are not", () => {
    expect(selectFeatured(s, projects, "results-top", { ...page, includeSlugs: ["a1", "d1"] }).map((item) => item.project.slug)).toEqual(["d1"]);
  });
});

describe("selling line on Featured cards", () => {
  it("uses the listing's own first highlight and never invents one", () => {
    expect(sellingLine({ highlights: ["", "Rent paid out every quarter in USD", "Second"] })).toBe("Rent paid out every quarter in USD");
    expect(sellingLine({ highlights: [] })).toBeUndefined();
    expect(sellingLine({ highlights: undefined })).toBeUndefined();
  });
  it("cuts a long highlight at a word", () => {
    const line = sellingLine({ highlights: ["Also sold in shares: USD 25,000 for one twelfth of the villa, with rent paid out every quarter"] }, 60)!;
    expect(line.length).toBeLessThanOrEqual(61);
    expect(line.endsWith("…")).toBe(true);
    expect(line.startsWith("Also sold in shares: USD 25,000")).toBe(true);
  });
});

describe("website link add-on", () => {
  const now = new Date(Date.UTC(2026, 10, 15));
  const link = (developerSlug: string, href: string, over: Partial<FeaturedState["bookings"][number]> = {}): FeaturedState["bookings"][number] =>
    ({ id: `add-${developerSlug}-${href}`, type: "website-link", developerSlug, startDate: "2026-11-01", endDate: "2026-11-30", creative: { image: "", headline: "", ctaHref: href }, ...over });
  const withBookings = (bookings: FeaturedState["bookings"]): FeaturedState => ({ packages: [], bookings, demo: false });

  it("no booking, no website", () => {
    expect(websiteLinkFor(withBookings([]), "a", "a1", now)).toBeUndefined();
  });
  it("a booking without a project covers every project of that developer only", () => {
    const s = withBookings([link("a", "https://a.example/")]);
    expect(websiteLinkFor(s, "a", "a1", now)).toBe("https://a.example/");
    expect(websiteLinkFor(s, "a", "a2", now)).toBe("https://a.example/");
    expect(websiteLinkFor(s, "b", "b1", now)).toBeUndefined();
  });
  it("a booking for one project wins for that project and does not cover the others", () => {
    const s = withBookings([link("a", "https://a.example/one", { projectSlug: "a1" })]);
    expect(websiteLinkFor(s, "a", "a1", now)).toBe("https://a.example/one");
    expect(websiteLinkFor(s, "a", "a2", now)).toBeUndefined();
  });
  it("an ended booking and a link that is not a web address give nothing", () => {
    expect(websiteLinkFor(withBookings([link("a", "https://a.example/", { endDate: "2026-11-10" })]), "a", "a1", now)).toBeUndefined();
    expect(websiteLinkFor(withBookings([link("a", "javascript:alert(1)")]), "a", "a1", now)).toBeUndefined();
    expect(websiteUrl("/projects/x")).toBeUndefined();
  });
});

describe("paid social links", () => {
  it("only developers with an active Elite package keep social icons; unpaid keep WhatsApp only", async () => {
    const { hasSocialIconsPerk, onlyWhatsApp } = await import("./engine");
    const state = { demo: false, bookings: [], packages: [{ id: "p", developerSlug: "paid-dev", tier: "elite" as const, startDate: "2026-01-01", endDate: "2026-12-31", slots: 1, projectSlugs: [] }, { id: "q", developerSlug: "featured-dev", tier: "premium" as const, startDate: "2026-01-01", endDate: "2026-12-31", slots: 1, projectSlugs: [] }] };
    expect(hasSocialIconsPerk(state, "featured-dev", new Date("2026-06-01"))).toBe(false); // Premium and Featured do not unlock icons
    expect(hasSocialIconsPerk(state, "paid-dev", new Date("2026-06-01"))).toBe(true);
    expect(hasSocialIconsPerk(state, "free-dev", new Date("2026-06-01"))).toBe(false);
    expect(hasSocialIconsPerk(state, "paid-dev", new Date("2027-02-01"))).toBe(false);
    expect(onlyWhatsApp({ whatsapp: "94771234567", facebook: "https://fb.com/x" } as { whatsapp?: string })).toEqual({ whatsapp: "94771234567" });
    expect(onlyWhatsApp(undefined)).toBeUndefined();
  });
});

describe("eliteNewsletterFeature", () => {
  it("only features an Elite package's project, never Premium or Featured", () => {
    expect(eliteNewsletterFeature(state([pkg("p1", "a", "premium", ["a1"]), pkg("p2", "b", "featured", ["b1"])]), projects, NOW)).toBeUndefined();
    expect(eliteNewsletterFeature(state([pkg("p1", "a", "elite", ["a1"])]), projects, NOW)?.project.slug).toBe("a1");
  });
  it("skips expired packages, sold-out projects and demo data", () => {
    expect(eliteNewsletterFeature(state([pkg("p1", "a", "elite", ["a1"], { endDate: "2026-11-10" })]), projects, NOW)).toBeUndefined();
    expect(eliteNewsletterFeature(state([pkg("p1", "a", "elite", ["a1"])]), [project("a1", "a", { status: "Sold Out" } as Partial<Project>)], NOW)).toBeUndefined();
    expect(eliteNewsletterFeature({ ...state([pkg("p1", "a", "elite", ["a1"])]), demo: true }, projects, NOW)).toBeUndefined();
  });
  it("rotates Elite developers week by week", () => {
    const st = state([pkg("p1", "a", "elite", ["a1"]), pkg("p2", "b", "elite", ["b1"])]);
    const week = 7 * 86400000;
    const a = eliteNewsletterFeature(st, projects, NOW)?.project.slug;
    const b = eliteNewsletterFeature(st, projects, new Date(NOW.getTime() + week))?.project.slug;
    expect(new Set([a, b])).toEqual(new Set(["a1", "b1"]));
  });
});
