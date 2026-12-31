import { PLANS } from "../plans";

export const VILLAS = [
  { slug: "reef-suite", sqft: 750, name: "Reef Suite", facts: "1 bedroom, 750 sq ft", rooms: PLANS.seaSuite, image: "1790276317950-cd0cad99655d", text: "One generous room, one wide deck. Made for two people and a suitcase." },
  { slug: "horizon-villa", sqft: 1400, name: "Horizon Villa", facts: "2 bedrooms, 1,400 sq ft", rooms: PLANS.seaVilla, image: "1790276319296-1a47fce989ff", text: "Two bedrooms, both with the sea in the window, and a plunge pool off the deck." },
  { slug: "tidewater-villa", sqft: 2100, name: "Tidewater Villa", facts: "3 bedrooms, 2,100 sq ft", rooms: PLANS.seaHouse, image: "1776761420412-e6451f458162", text: "The one closest to the water. Its deck is as wide as the house." },
] as const;

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
