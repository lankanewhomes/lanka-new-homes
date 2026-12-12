import { describe, expect, it, vi } from "vitest"

// The module imports the mailer and Supabase admin client at load time; the matcher under test is pure.
vi.mock("@/lib/mailer", () => ({ createMailTransport: vi.fn() }))
vi.mock("@/lib/supabase", () => ({ supabaseAdmin: {} }))
vi.mock("@/lib/project-store", () => ({ getAllProjects: vi.fn() }))
vi.mock("@/lib/land-store", () => ({ getAllLands: vi.fn() }))

import { matchesSavedSearch } from "./saved-search-alerts"
import type { Project } from "@/types"

const home = { type: "Apartments", city: "Colombo", bedrooms: "3", startingPriceLkr: 25_000_000 } as Project
const land = { type: "Residential & Commercial", city: "Colombo", bedrooms: "-", startingPriceLkr: 0, isLand: true } as Project

describe("matchesSavedSearch", () => {
  it("matches homes with the old filter shape, as before", () => {
    expect(matchesSavedSearch(home, { propertyType: "Apartments", city: "colombo", bedrooms: "3", maxPriceLkr: 30_000_000 })).toBe(true)
    expect(matchesSavedSearch(home, { propertyType: "Villas" })).toBe(false)
  })

  it("never matches a land plot for a home search", () => {
    expect(matchesSavedSearch(land, { city: "Colombo" })).toBe(false)
  })

  it("matches only land plots for a land search", () => {
    expect(matchesSavedSearch(land, { kind: "land", city: "Colombo" })).toBe(true)
    expect(matchesSavedSearch(home, { kind: "land", city: "Colombo" })).toBe(false)
  })

  it("matches a land use inside a combined land type", () => {
    expect(matchesSavedSearch(land, { kind: "land", propertyType: "Residential" })).toBe(true)
    expect(matchesSavedSearch(land, { kind: "land", propertyType: "Commercial" })).toBe(true)
    expect(matchesSavedSearch(land, { kind: "land", propertyType: "Agricultural" })).toBe(false)
  })
})
