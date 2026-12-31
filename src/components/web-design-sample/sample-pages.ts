// Every inner page of the six sample websites: address, name and description. The route files, the header and the footer menus all read this
// list. Each site also has its home page (samplePath without a page). `home: true` marks a page about one home type.
type PageInfo = { title: string; about: string; home?: true };

export const SAMPLE_PAGES = {
  halcyon: {
    villas: { title: "Villas", about: "Three villa types compared side by side." },
    "garden-villa": { title: "Garden Villa", about: "Three bedrooms and a garden along the whole side of the house.", home: true },
    "terrace-villa": { title: "Terrace Villa", about: "Four bedrooms behind a terrace as wide as the house.", home: true },
    "pool-villa": { title: "Pool Villa", about: "Four bedrooms and a study around a private pool.", home: true },
    availability: { title: "Availability", about: "All thirty-two plots, on the site plan and in a list." },
    garden: { title: "The garden", about: "What flowers when, and what is inside the gate." },
    location: { title: "Location", about: "Battaramulla and the places around it, by car." },
    contact: { title: "Arrange a visit", about: "Walk around, or see the site by video." },
  },
  meridian: {
    homes: { title: "Homes", about: "Studios, two-bedroom homes and penthouses, by floor." },
    studio: { title: "Studio", about: "One open room with a balcony across its whole width.", home: true },
    "two-bedroom": { title: "Two-bedroom", about: "Bedrooms at one end, living at the other.", home: true },
    penthouse: { title: "Penthouse", about: "Three bedrooms and a study behind a full-width terrace.", home: true },
    building: { title: "The building", about: "What is open, hour by hour." },
    progress: { title: "Progress", about: "The structure, floor by floor and month by month." },
    city: { title: "The city", about: "How long it takes to reach the rest of Colombo." },
    contact: { title: "Book a viewing", about: "Viewings by day and after dark." },
  },
  "azure-cove": {
    villas: { title: "Villas", about: "Six villas, and how close each one is to the water." },
    "reef-suite": { title: "Reef Suite", about: "One bedroom and one wide deck.", home: true },
    "horizon-villa": { title: "Horizon Villa", about: "Two bedrooms, both with the sea in the window.", home: true },
    "tidewater-villa": { title: "Tidewater Villa", about: "Three bedrooms, closest to the water.", home: true },
    "life-here": { title: "Life here", about: "What to do in Mirissa, month by month." },
    owning: { title: "Owning one", about: "Who looks after the villa when you are away." },
    gallery: { title: "Gallery", about: "The villas, the beach and the bay in photographs." },
    contact: { title: "Plan a visit", about: "Stay a night before you decide." },
  },
  obsidian: {
    villas: { title: "Villas", about: "Monolith, Courtyard and Pavilion." },
    monolith: { title: "Monolith", about: "One great room beside one long court.", home: true },
    courtyard: { title: "Courtyard", about: "Every room looks into the same square of sky.", home: true },
    pavilion: { title: "Pavilion", about: "A roof, a reflecting pool, and very little else.", home: true },
    architecture: { title: "Architecture", about: "How the sun moves through a courtyard house." },
    specification: { title: "Specification", about: "What each villa is built with." },
    contact: { title: "Visit", about: "One family at a time, by appointment." },
  },
  highgrove: {
    villas: { title: "Villas", about: "Eight villas, listed from the ridge to the valley." },
    "ridge-villa": { title: "Ridge Villa", about: "Along the top of the hill, on one level.", home: true },
    "tea-house": { title: "Tea House", about: "In the middle of the tea, with a veranda for a main room.", home: true },
    "valley-villa": { title: "Valley Villa", about: "The largest, with a pool that ends in the valley.", home: true },
    estate: { title: "The estate", about: "How a leaf from this hill becomes a cup of tea." },
    weekend: { title: "A weekend here", about: "Friday evening to Sunday afternoon on the hill." },
    "getting-here": { title: "Getting here", about: "The road up from Kandy, drawn by height." },
    contact: { title: "Come and stay", about: "Walk the slope and choose your height." },
  },
  "willow-court": {
    homes: { title: "Homes", about: "Three kinds of townhouse, and which one fits you." },
    starter: { title: "Starter home", about: "Three bedrooms and nothing you will not use.", home: true },
    family: { title: "Family home", about: "Four real bedrooms and a study.", home: true },
    corner: { title: "Corner home", about: "Garden on two sides.", home: true },
    buying: { title: "Buying", about: "The payments, the papers and the questions." },
    neighbourhood: { title: "Neighbourhood", about: "Schools, shops and a normal Saturday." },
    news: { title: "Lane news", about: "What has been happening on the lane." },
    contact: { title: "Visit us", about: "Come and see the lane, and bring the children." },
  },
} as const satisfies Record<string, Record<string, PageInfo>>;

export type SampleSiteId = keyof typeof SAMPLE_PAGES;
export type SamplePageId<S extends SampleSiteId> = keyof (typeof SAMPLE_PAGES)[S] & string;

/** Halcyon is the first sample, so its home page is /web-design/sample itself. */
export function samplePath(site: SampleSiteId, page?: string): string {
  if (page) return `/web-design/sample/${site}/${page}`;
  return site === "halcyon" ? "/web-design/sample" : `/web-design/sample/${site}`;
}

/** The contact page with the picked home already in the form. */
export const askPath = (site: SampleSiteId, home: string) => `${samplePath(site, "contact")}?home=${encodeURIComponent(home)}#enquire`;

export const samplePageList = (site: SampleSiteId) => Object.entries<PageInfo>(SAMPLE_PAGES[site]).map(([id, info]) => ({ id, ...info }));

export const samplePageParams = (site: SampleSiteId) => Object.keys(SAMPLE_PAGES[site]).map((page) => ({ page }));

export function isSamplePage<S extends SampleSiteId>(site: S, page: string): page is SamplePageId<S> {
  return Object.hasOwn(SAMPLE_PAGES[site], page);
}
