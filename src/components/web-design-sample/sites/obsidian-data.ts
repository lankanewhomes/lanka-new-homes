import { PLANS } from "../plans";

export const HOUSES = [
  { slug: "monolith", sqft: 2900, name: "Monolith", beds: "4 bedrooms", size: "2,900 sq ft", state: "Available", rooms: PLANS.monolith },
  { slug: "courtyard", sqft: 3400, name: "Courtyard", beds: "4 bedrooms, study", size: "3,400 sq ft", state: "Available", rooms: PLANS.courtyard },
  { slug: "pavilion", sqft: 4100, name: "Pavilion", beds: "4 bedrooms, study", size: "4,100 sq ft", state: "Reserved", rooms: PLANS.pavilion },
] as const;
