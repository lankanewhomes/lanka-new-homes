import { PLANS } from "../plans";

export const TYPES = {
  ridge: { slug: "ridge-villa", sqft: 2100, name: "Ridge Villa", facts: "3 bedrooms, 2,100 sq ft", rooms: PLANS.ridge, text: "Along the top of the hill, on one level, with the terrace looking straight down the rows." },
  tea: { slug: "tea-house", sqft: 1750, name: "Tea House", facts: "3 bedrooms, 1,750 sq ft", rooms: PLANS.teaHouse, text: "In the middle of the tea. The veranda is the main room, and the rest of the house knows it." },
  valley: { slug: "valley-villa", sqft: 3200, name: "Valley Villa", facts: "4 bedrooms and a study, 3,200 sq ft", rooms: PLANS.valley, text: "The largest, with a pool whose far edge disappears into the valley." },
} as const;

// Eight villas along the slope: x and y sit on the drawn hillside below.
export const VILLAS = [
  { x: 214, y: 118, height: 1168, type: "ridge" }, { x: 316, y: 132, height: 1151, type: "ridge" },
  { x: 438, y: 186, height: 1112, type: "tea" }, { x: 540, y: 236, height: 1078, type: "tea" },
  { x: 640, y: 280, height: 1049, type: "tea" }, { x: 748, y: 318, height: 1021, type: "valley" },
  { x: 862, y: 352, height: 996, type: "valley" }, { x: 984, y: 380, height: 973, type: "valley" },
] as const;
