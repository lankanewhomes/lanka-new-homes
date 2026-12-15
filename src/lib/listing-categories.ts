import type { Metadata } from "next";
import { withSocial } from "@/lib/seo";
import type { Project } from "@/types";
import type { BreadcrumbEntry } from "@/lib/seo";

export type ProjectCategory = {
  path: string;
  breadcrumbLabel: string;
  breadcrumbs: BreadcrumbEntry[];
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  /** Optional written explainer shown under the results (adds crawlable context to a card-heavy page). */
  about?: { title: string; paragraphs: string[] };
  relatedPaths: string[];
  /** Extra words that should find this page in the site search (alternate spellings, brand names). */
  extraKeywords?: string;
  filter: (project: Project) => boolean;
};

const BEACH_LOCATIONS = ["galle", "hikkaduwa", "negombo", "trincomalee", "bentota", "mirissa", "weligama", "tangalle", "unawatuna", "arugam bay", "mount lavinia"];

function textIncludes(project: Project, needle: string) {
  const haystack = `${project.name} ${project.description} ${project.summary} ${project.location}`.toLowerCase();
  return haystack.includes(needle.toLowerCase());
}

function isInColombo(project: Project) {
  return (project.district ?? "").toLowerCase() === "colombo" || (project.city ?? "").toLowerCase().includes("colombo") || (project.location ?? "").toLowerCase().includes("colombo");
}

const isApartment = (project: Project) => /apartment|condominium|penthouse/i.test(project.type ?? "");
const isHouseType = (project: Project) => ["house", "villas", "luxury villas", "townhouse"].includes((project.type ?? "").toLowerCase());
const isCompleted = (project: Project) => (project.status as string) === "Completed";
const inTown = (town: string) => (project: Project) => new RegExp(town, "i").test(`${project.district ?? ""} ${project.city ?? ""} ${project.location ?? ""}`);
const isInKandy = inTown("kandy");

export const projectCategories: Record<string, ProjectCategory> = {
  "keells-homes-for-sale": {
    path: "/projects/keells-homes-for-sale",
    breadcrumbLabel: "Keells Homes",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Keells Homes" }],
    metaTitle: "Keells Homes for Sale in Sri Lanka",
    metaDescription: "Browse John Keells Properties homes for sale in Sri Lanka: Vauxhall DSTRCT, VIMAN Ja-Ela, Cinnamon Life and TRI-ZEN apartments, with prices, floor plans and photos.",
    h1: "Keells Homes for Sale in Sri Lanka",
    intro: "Looking for Keells homes for sale? These are the apartments developed by John Keells Properties, the real estate arm of the John Keells Group, from landmark Colombo 02 towers to the VIMAN community in Ja-Ela, each with current prices, floor plans and photos.",
    about: { title: "About Keells homes and John Keells Properties", paragraphs: [
      "John Keells Properties is the real estate arm of the John Keells Group, Sri Lanka's largest conglomerate. Established in 2003, it develops luxury city apartments and suburban communities across Sri Lanka. Its landmark projects include The Monarch, The Emperor, OnThree20, Cinnamon Life, TRI-ZEN and VIMAN. People search for it as Keells, Keels or John Keells homes; this page gathers all of its homes for sale in Sri Lanka that are listed on LankaNewHomes.",
      "The collection currently covers Vauxhall DSTRCT on Vauxhall Street in Colombo 02, VIMAN Ja-Ela Apartments close to the Colombo–Katunayake Expressway, The Residences at Cinnamon Life in Colombo 02 and TRI-ZEN Apartments at Union Place, Colombo 02. Each listing shows the developer's own details: location, status, floor plans, sizes and the payment plan where one has been published.",
      "To compare Keells apartments, open each project to see its floor plans and amenities, then use the enquiry form on the listing: it goes straight to the developer. For the company profile and everything John Keells Properties has listed, see the developer page linked below.",
    ] },
    relatedPaths: ["/developers/john-keells-properties", "/projects/colombo", "/projects/luxury"],
    extraKeywords: "keells keels john keells john keels jkp keells properties keells apartments",
    filter: (project) => (project.developerName ?? "").toLowerCase().includes("john keells"),
  },
  "prime-lands-apartments": {
    path: "/projects/prime-lands-apartments",
    breadcrumbLabel: "Prime Lands Apartments",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Prime Lands Apartments" }],
    metaTitle: "Prime Lands Apartments for Sale in Sri Lanka",
    metaDescription: "Browse Prime Lands apartments and new homes for sale in Sri Lanka: current projects from Prime Lands with prices, floor plans, photos and locations.",
    h1: "Prime Lands Apartments for Sale in Sri Lanka",
    intro: "Looking for Prime Lands apartments? These are the apartment and housing projects developed by Prime Lands, one of Sri Lanka's best-known property developers, each with current prices, floor plans and photos. More Prime Lands apartments are being added as they are confirmed.",
    about: { title: "About Prime Lands apartments", paragraphs: [
      "Prime Lands (Prime Lands (Pvt) Ltd) is a Sri Lankan property developer known for its land plots, residential communities and, more recently, apartment projects in and around Colombo and in towns such as Negombo and Kadawatha. People search for it as Prime Lands apartments, Prime Residencies or Prime Lands homes.",
      "This page gathers every Prime Lands project listed on LankaNewHomes. Open a project to see its floor plans, sizes, amenities and payment plan where the developer has published one, and to check which units are still available.",
      "Use the enquiry form on any listing to ask Prime Lands about prices, a site visit or availability: it goes straight to the developer. For the company profile and its land plots, see the Prime Lands developer page and the land listings.",
    ] },
    relatedPaths: ["/developers/prime-lands", "/land", "/projects/colombo"],
    extraKeywords: "prime lands apartments prime lands apartment prime lands homes prime residencies prime lands condominium prime lands colombo",
    filter: (project) => (project.developerName ?? "").toLowerCase().includes("prime lands"),
  },
  "apartments-for-sale-in-athurugiriya": {
    path: "/projects/apartments-for-sale-in-athurugiriya",
    breadcrumbLabel: "Athurugiriya Apartments",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Apartments in Athurugiriya" }],
    metaTitle: "Apartments for Sale in Athurugiriya",
    metaDescription: "Browse new apartments for sale in Athurugiriya, Sri Lanka: current projects with prices, floor plans, photos and developer details.",
    h1: "Apartments for Sale in Athurugiriya",
    intro: "Looking for apartments for sale in Athurugiriya? These are the new apartment projects in Athurugiriya, a growing suburb southeast of Colombo, each with current prices, floor plans and photos.",
    about: { title: "About apartments in Athurugiriya", paragraphs: [
      "Athurugiriya is a suburb in the Colombo district, about 15 km southeast of the city centre, close to Malabe, Kottawa and Battaramulla. It is reached by the Athurugiriya interchange on the Outer Circular Highway and the Southern Expressway link, which makes it a practical base for commuting into Colombo.",
      "This page gathers the apartment projects in Athurugiriya that are listed on LankaNewHomes. Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available.",
      "Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them. For more about the area, see the Athurugiriya neighbourhood guide linked below.",
    ] },
    relatedPaths: ["/neighborhoods/athurugiriya", "/projects/colombo", "/projects/villas"],
    extraKeywords: "apartments for sale in athurugiriya athurugiriya apartments athurugiriya condominium athurugiriya flats apartment athurugiriya",
    filter: (project) => /apartment|condominium/i.test(project.type ?? "") && `${project.city ?? ""} ${project.location ?? ""}`.toLowerCase().includes("athurugiriya"),
  },
  "gated-community-houses-for-sale": {
    path: "/projects/gated-community-houses-for-sale",
    breadcrumbLabel: "Gated Community Houses",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Gated Community Houses" }],
    metaTitle: "Gated Community Houses for Sale in Sri Lanka",
    metaDescription: "Gated community houses for sale in Sri Lanka: new houses, villas and townhouses in secure communities, with prices, floor plans and photos.",
    h1: "Gated Community Houses for Sale in Sri Lanka",
    intro: "Looking for a gated community house in Sri Lanka? These are new houses, villas and townhouses in gated and secure communities, with controlled entry, shared amenities and prices, floor plans and photos for each.",
    about: { title: "Buying a house in a gated community in Sri Lanka", paragraphs: [
      "A gated community is a residential development with controlled entry, usually with security staff, internal roads and shared facilities such as a clubhouse, pool, play area or green space. In Sri Lanka many new house and villa developments are sold this way, so buyers get a private, managed neighbourhood instead of a single standalone plot.",
      "This page gathers the new houses, villas and townhouses on LankaNewHomes whose developer describes them as gated communities. Each listing shows the developer, location, status, floor plans and sizes, and the payment plan where one has been published.",
      "Before you reserve, ask what the monthly maintenance charge covers, who manages the community after handover, and which facilities are built and which are still planned. Enquiries sent from a listing go straight to the developer.",
    ] },
    relatedPaths: ["/projects/brand-new-houses-for-sale", "/projects/villas", "/land"],
    extraKeywords: "gated community house gated community houses for sale gated community sri lanka gated community homes gated house sri lanka secure community house",
    filter: (project) => ["house", "villas", "luxury villas", "townhouse"].includes((project.type ?? "").toLowerCase()) && textIncludes(project, "gated"),
  },
  "brand-new-houses-for-sale": {
    path: "/projects/brand-new-houses-for-sale",
    breadcrumbLabel: "Brand New Houses",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Brand New Houses" }],
    metaTitle: "New Houses for Sale in Sri Lanka: Brand New Homes & Villas",
    metaDescription: "New houses for sale in Sri Lanka, brand new houses: new villas, townhouses and gated-community homes from developers, with prices, floor plans and photos.",
    h1: "Brand New Houses for Sale in Sri Lanka",
    intro: "Looking for a house in Sri Lanka for sale, or a brand new house? These are new-build houses, villas and townhouses from developers, in gated communities and standalone projects from Colombo's suburbs to the coast and the hill country, each with prices, floor plans and photos.",
    about: { title: "Buying a brand new house in Sri Lanka", paragraphs: [
      "A brand new house is a home that has just been built, or is still being built, by a developer and has never been lived in. On LankaNewHomes this page gathers the new houses, villas and townhouses that are on sale now or under construction, so you can compare them in one place instead of searching developer by developer.",
      "Every listing shows the developer, location, status, floor plans and sizes, and the payment plan where the developer has published one. Many new houses are sold in gated communities with shared amenities; others are single villas or townhouses. Open a listing to see its photos, nearby places and what the developer includes.",
      "Before you reserve, ask the developer for the title and approvals, the sales agreement, how each payment is linked to construction progress, and the handover date. You can send an enquiry from any listing and it goes straight to the developer. If you are buying from overseas, see our guide for foreign buyers.",
    ] },
    relatedPaths: ["/projects/houses-for-sale-in-colombo", "/projects/houses-for-sale-in-kandy", "/projects/villas", "/land"],
    extraKeywords: "houses for sale sri lanka new houses for sale sri lanka brand new house new house for sale new houses houses for sale new villas new homes townhouse house in sri lanka for sale house for sale in sri lanka",
    filter: (project) => ["house", "villas", "luxury villas", "townhouse"].includes((project.type ?? "").toLowerCase()) && (project.status as string) !== "Completed",
  },
  "luxury-apartments-for-sale-in-colombo": {
    path: "/projects/luxury-apartments-for-sale-in-colombo",
    breadcrumbLabel: "Luxury Apartments in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Luxury Apartments in Colombo" }],
    metaTitle: "Luxury Apartments for Sale in Colombo",
    metaDescription: "Luxury apartments for sale in Colombo: premium new condominiums with full amenity packages, floor plans, photos and developer details.",
    h1: "Luxury Apartments for Sale in Colombo",
    intro: "Premium new apartments for sale in Colombo, from sea-view towers to high-floor residences in prime addresses, each with current prices, floor plans and photos.",
    about: { title: "About luxury apartments in Colombo", paragraphs: [
      "Luxury apartments in Colombo are new condominiums with high-end finishes, full amenity packages (pool, gym, security, concierge) and prime addresses in areas such as Colombo 2, 3, 5 and 7 and the Port City. This page gathers the Colombo projects at the top of the price range or listed as luxury.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For luxury apartments across the rest of the country, see [luxury apartments and condos in Sri Lanka](/projects/luxury), or browse [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/projects/colombo", "/projects/luxury", "/projects/port-city-colombo"],
    extraKeywords: "luxury apartments for sale in colombo luxury apartments colombo luxury condo colombo premium apartments colombo",
    filter: (project) => isInColombo(project) && isApartment(project) && !isCompleted(project) && (project.startingPriceLkr >= 60_000_000 || textIncludes(project, "luxury")),
  },
  "flats-for-sale-in-colombo": {
    path: "/projects/flats-for-sale-in-colombo",
    breadcrumbLabel: "Flats in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Flats in Colombo" }],
    metaTitle: "Flats for Sale in Colombo, Sri Lanka",
    metaDescription: "Flats for sale in Colombo, Sri Lanka: new flat and apartment projects with starting prices, floor plans and developer details. Open to buyers in the UK and overseas.",
    h1: "Flats for Sale in Colombo",
    intro: "New flats (apartments) for sale in Colombo, with starting prices, floor plans and photos. Overseas buyers can buy apartments if the full price is paid from abroad before the deed.",
    about: { title: "About flats for sale in Colombo", paragraphs: [
      "In Sri Lanka a flat is usually sold as an apartment or condominium unit. This page lists every new apartment project in Colombo with a published price, from city-centre towers in Colombo 2 and 3 to quieter projects in Colombo 5 and 8.",
      "Foreign buyers can buy a flat if the whole price arrives as an inward foreign remittance before the deed is signed. Read the [foreign buyer guide](/guides/foreigners-buying-property) for the rules, and the [apartment price guide](/guides/apartment-prices-in-colombo) to compare starting prices by area.",
      "Use the enquiry form on any listing to ask the developer about prices, availability or a viewing. It goes straight to them, with no agent in between.",
    ] },
    relatedPaths: ["/projects/colombo", "/guides/apartment-prices-in-colombo", "/guides/foreigners-buying-property"],
    extraKeywords: "flats for sale in colombo flats colombo sri lanka flat for sale colombo buy flat colombo",
    filter: (project) => isInColombo(project) && isApartment(project) && String(project.status) !== "Sold Out",
  },
  "cheap-apartments-for-sale-in-colombo": {
    path: "/projects/cheap-apartments-for-sale-in-colombo",
    breadcrumbLabel: "Affordable Apartments in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Affordable Apartments in Colombo" }],
    metaTitle: "Cheap Apartments for Sale in Colombo",
    metaDescription: "Cheap apartments for sale in Colombo: the lower-priced new apartment projects, with starting prices, floor plans and developer details.",
    h1: "Cheap Apartments for Sale in Colombo",
    intro: "The lower-priced new apartment projects in Colombo and its suburbs, with published starting prices, floor plans and photos.",
    about: { title: "About affordable apartments in Colombo", paragraphs: [
      "This page lists the new apartment projects in Colombo with a published starting price of Rs. 40 million or less, the more affordable end of the Colombo market. Prices are the developer's starting price for the smallest unit, so compare the price per square foot and what is included, not just the headline figure.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Prefer something larger or more central? See [luxury apartments in Colombo](/projects/luxury-apartments-for-sale-in-colombo) or [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/projects/colombo", "/projects/2-bedroom-apartments-for-sale-in-colombo", "/projects/pre-construction"],
    extraKeywords: "cheap apartments for sale in colombo affordable apartments colombo low price apartments colombo budget apartments colombo",
    filter: (project) => isInColombo(project) && isApartment(project) && !isCompleted(project) && project.startingPriceLkr > 0 && project.startingPriceLkr <= 40_000_000,
  },
  "brand-new-apartments-for-sale-in-colombo": {
    path: "/projects/brand-new-apartments-for-sale-in-colombo",
    breadcrumbLabel: "Brand New Apartments in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Brand New Apartments in Colombo" }],
    metaTitle: "Brand New Apartments for Sale in Colombo",
    metaDescription: "Brand new apartments for sale in Colombo: new-build apartment projects on sale now or under construction, with prices, floor plans and photos.",
    h1: "Brand New Apartments for Sale in Colombo",
    intro: "New-build apartments in Colombo that are on sale now or under construction, direct from developers, with current prices, floor plans and photos.",
    about: { title: "Buying a brand new apartment in Colombo", paragraphs: [
      "A brand new apartment is a unit in a building that has just been completed or is still being built and has never been lived in. This page gathers the Colombo projects that are on sale now or under construction, and leaves out completed buildings.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Buying off-plan? See [pre-construction projects](/projects/pre-construction) and our guide to [questions to ask before buying a home in Sri Lanka](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
    ] },
    relatedPaths: ["/projects/colombo", "/projects/pre-construction", "/projects/luxury-apartments-for-sale-in-colombo"],
    extraKeywords: "brand new apartments for sale in colombo new apartments colombo new build apartments colombo",
    filter: (project) => isInColombo(project) && isApartment(project) && !isCompleted(project),
  },
  "2-bedroom-apartments-for-sale-in-colombo": {
    path: "/projects/2-bedroom-apartments-for-sale-in-colombo",
    breadcrumbLabel: "2 Bedroom Apartments in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "2 Bedroom Apartments in Colombo" }],
    metaTitle: "2 Bedroom Apartments for Sale in Colombo",
    metaDescription: "2 bedroom apartments for sale in Colombo: new projects with 2-bedroom floor plans, sizes, prices and developer details.",
    h1: "2 Bedroom Apartments for Sale in Colombo",
    intro: "New apartment projects in Colombo that offer 2-bedroom units, with floor plans, sizes and starting prices.",
    about: { title: "About 2 bedroom apartments in Colombo", paragraphs: [
      "Two-bedroom apartments are the most common choice for couples, small families and investors in Colombo. This page lists the Colombo projects that have at least one 2-bedroom floor plan; open a project to see the exact 2-bedroom sizes and layouts.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Need more space? See [all new apartment projects in Colombo](/projects/colombo), or look at the area pages such as [apartments in Colombo 5](/projects/colombo/colombo-5).",
    ] },
    relatedPaths: ["/projects/colombo", "/projects/cheap-apartments-for-sale-in-colombo", "/projects/brand-new-apartments-for-sale-in-colombo"],
    extraKeywords: "2 bedroom apartments for sale in colombo two bedroom apartments colombo 2br apartments colombo",
    filter: (project) => isInColombo(project) && isApartment(project) && !isCompleted(project) && (project.floorPlans ?? []).some((plan) => plan.bedrooms === 2),
  },
  "houses-for-sale-in-colombo": {
    path: "/projects/houses-for-sale-in-colombo",
    breadcrumbLabel: "Houses in Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Houses in Colombo" }],
    metaTitle: "Houses for Sale in Colombo",
    metaDescription: "Houses for sale in Colombo, Sri Lanka: new houses, villas and townhouses from developers, with prices, floor plans and photos.",
    h1: "Houses for Sale in Colombo",
    intro: "New houses, villas and townhouses for sale in Colombo and its suburbs, from developers, with prices, floor plans and photos.",
    about: { title: "About houses for sale in Colombo", paragraphs: [
      "Houses for sale in Colombo here means new-build houses, villas and townhouses from developers, in gated communities and standalone projects across Colombo and suburbs such as Thalawathugoda, Dehiwala, Kottawa and Mount Lavinia.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land to build on? See [land for sale in Colombo](/land/best-land-for-sale-in-colombo). Prefer an apartment? See [new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/projects/brand-new-houses-for-sale", "/land/best-land-for-sale-in-colombo", "/projects/colombo"],
    extraKeywords: "houses for sale in colombo houses for sale sri lanka colombo house colombo villas colombo",
    filter: (project) => isInColombo(project) && isHouseType(project),
  },
  "houses-for-sale-in-kandy": {
    path: "/projects/houses-for-sale-in-kandy",
    breadcrumbLabel: "Kandy",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Kandy" }],
    metaTitle: "Houses & Apartments for Sale in Kandy",
    metaDescription: "Houses and apartments for sale in Kandy, Sri Lanka: new projects with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Kandy",
    intro: "New houses, villas and apartments for sale in Kandy, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Kandy", paragraphs: [
      "Kandy, in the central hills, is Sri Lanka's second most searched property market after Colombo. This page lists the new houses, villas and apartment projects in the Kandy area on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land in the area? See [land for sale in Kandy district](/land/district/kandy), or [all land for sale in Sri Lanka](/land).",
    ] },
    relatedPaths: ["/land/district/kandy", "/projects/villas", "/projects/brand-new-houses-for-sale"],
    extraKeywords: "houses for sale in kandy kandy houses kandy apartments for sale in kandy property kandy",
    filter: isInKandy,
  },
  "houses-for-sale-in-negombo": {
    path: "/projects/houses-for-sale-in-negombo",
    breadcrumbLabel: "Negombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Negombo" }],
    metaTitle: "Houses & Apartments for Sale in Negombo",
    metaDescription: "Houses and apartments for sale in Negombo, Sri Lanka: new projects near the beach and airport, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Negombo",
    intro: "New houses, villas and apartments for sale in Negombo, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Negombo", paragraphs: [
      "Negombo is a coastal town in the Gampaha district, about 35 km north of Colombo and close to the international airport. This page lists the new houses, villas and apartment projects in the Negombo area on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Gampaha district](/land/district/gampaha), which includes Negombo, or [all land for sale in Sri Lanka](/land).",
    ] },
    relatedPaths: ["/land/district/gampaha", "/projects/beachfront", "/projects/brand-new-houses-for-sale"],
    extraKeywords: "houses for sale in negombo negombo houses negombo apartments for sale in negombo property negombo",
    filter: inTown("negombo"),
  },
  "houses-for-sale-in-nugegoda": {
    path: "/projects/houses-for-sale-in-nugegoda",
    breadcrumbLabel: "Nugegoda",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Nugegoda" }],
    metaTitle: "Houses & Apartments for Sale in Nugegoda",
    metaDescription: "Houses and apartments for sale in Nugegoda, Sri Lanka: new projects with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Nugegoda",
    intro: "New houses and apartments for sale in Nugegoda, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Nugegoda", paragraphs: [
      "Nugegoda is a busy suburb in the Colombo district, about 10 km south-east of the city centre, with shops, schools and good road links. This page lists the new houses and apartment projects in Nugegoda on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Nugegoda neighbourhood guide](/neighborhoods/nugegoda), or browse [houses for sale in Colombo](/projects/houses-for-sale-in-colombo).",
    ] },
    relatedPaths: ["/neighborhoods/nugegoda", "/projects/houses-for-sale-in-colombo", "/projects/colombo"],
    extraKeywords: "houses for sale in nugegoda nugegoda houses nugegoda apartments for sale in nugegoda property nugegoda",
    filter: inTown("nugegoda"),
  },
  "houses-for-sale-in-galle": {
    path: "/projects/houses-for-sale-in-galle",
    breadcrumbLabel: "Galle",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Galle" }],
    metaTitle: "Houses, Villas & Apartments for Sale in Galle",
    metaDescription: "Houses, villas and apartments for sale in Galle, Sri Lanka: new projects near the fort and beaches, with prices, floor plans, photos and developer details.",
    h1: "Houses, Villas & Apartments for Sale in Galle",
    intro: "New villas, houses and apartments for sale in Galle, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Galle", paragraphs: [
      "Galle, on the south-west coast, is known for its fort and beaches and is one of the main coastal property markets in Sri Lanka. This page lists the new villas, houses and apartment projects in the Galle area on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Galle](/land/district/galle), or browse [beachfront homes](/projects/beachfront) and [new villas](/projects/villas).",
    ] },
    relatedPaths: ["/land/district/galle", "/projects/villas", "/projects/beachfront"],
    extraKeywords: "houses for sale in galle galle houses galle villas for sale in galle property for sale sri lanka galle",
    filter: inTown("galle"),
  },
  "houses-for-sale-in-dehiwala": {
    path: "/projects/houses-for-sale-in-dehiwala",
    breadcrumbLabel: "Dehiwala",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Dehiwala" }],
    metaTitle: "Houses & Apartments for Sale in Dehiwala",
    metaDescription: "Houses and apartments for sale in Dehiwala, Sri Lanka: new projects near the coast and Colombo, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Dehiwala",
    intro: "New apartments, villas and houses for sale in Dehiwala, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Dehiwala", paragraphs: [
      "Dehiwala is a coastal suburb in the Colombo district, about 10 km south of the city centre and next to Mount Lavinia, with the railway and Galle Road running through it. This page lists the new apartment, villa and house projects in Dehiwala on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Dehiwala neighbourhood guide](/neighborhoods/dehiwala), or browse [houses for sale in Mount Lavinia](/projects/houses-for-sale-in-mount-lavinia) and [houses for sale in Colombo](/projects/houses-for-sale-in-colombo).",
    ] },
    relatedPaths: ["/neighborhoods/dehiwala", "/projects/houses-for-sale-in-mount-lavinia", "/projects/houses-for-sale-in-colombo"],
    extraKeywords: "houses for sale in dehiwala dehiwala houses dehiwala apartments for sale in dehiwala houses for sale in dehiwala mount lavinia",
    filter: inTown("dehiwala"),
  },
  "houses-for-sale-in-mount-lavinia": {
    path: "/projects/houses-for-sale-in-mount-lavinia",
    breadcrumbLabel: "Mount Lavinia",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Mount Lavinia" }],
    metaTitle: "Houses & Apartments for Sale in Mount Lavinia",
    metaDescription: "Houses and apartments for sale in Mount Lavinia, Sri Lanka: new projects near the beach, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Mount Lavinia",
    intro: "New apartments and houses for sale in Mount Lavinia, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Mount Lavinia", paragraphs: [
      "Mount Lavinia is a beachside suburb in the Colombo district, about 12 km south of the city centre, known for its beach and good road and rail links to Colombo. This page lists the new apartment and house projects in Mount Lavinia on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Mount Lavinia neighbourhood guide](/neighborhoods/mount-lavinia), or browse [houses for sale in Dehiwala](/projects/houses-for-sale-in-dehiwala) and [beachfront homes](/projects/beachfront).",
    ] },
    relatedPaths: ["/neighborhoods/mount-lavinia", "/projects/houses-for-sale-in-dehiwala", "/projects/beachfront"],
    extraKeywords: "houses for sale in mount lavinia mount lavinia houses mount lavinia apartments for sale in mount lavinia houses for sale in dehiwala mount lavinia",
    filter: inTown("mount lavinia"),
  },
  "houses-for-sale-in-kottawa": {
    path: "/projects/houses-for-sale-in-kottawa",
    breadcrumbLabel: "Kottawa",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Kottawa" }],
    metaTitle: "Houses & Apartments for Sale in Kottawa",
    metaDescription: "Houses and apartments for sale in Kottawa, Sri Lanka: new projects near the expressway, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Kottawa",
    intro: "New houses, villas and apartments for sale in Kottawa, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Kottawa", paragraphs: [
      "Kottawa is a growing suburb south-east of Colombo, at the Kottawa interchange of the Southern Expressway, which makes it a practical base for commuting into the city. This page lists the new houses, villas and apartment projects in Kottawa on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Colombo](/land/best-land-for-sale-in-colombo), or read the [Kottawa neighbourhood guide](/neighborhoods/kottawa).",
    ] },
    relatedPaths: ["/neighborhoods/kottawa", "/land/best-land-for-sale-in-colombo", "/projects/houses-for-sale-in-colombo"],
    extraKeywords: "houses for sale in kottawa kottawa houses kottawa apartments kottawa property for sale",
    filter: inTown("kottawa"),
  },
  "apartments-for-sale-in-rajagiriya": {
    path: "/projects/apartments-for-sale-in-rajagiriya",
    breadcrumbLabel: "Rajagiriya",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Rajagiriya" }],
    metaTitle: "Apartments for Sale in Rajagiriya",
    metaDescription: "Apartments for sale in Rajagiriya, Sri Lanka: new apartment projects with prices, floor plans, photos and developer details.",
    h1: "Apartments for Sale in Rajagiriya",
    intro: "New apartment projects in Rajagiriya, a central suburb next to Colombo, with current prices, floor plans and photos.",
    about: { title: "About apartments in Rajagiriya", paragraphs: [
      "Rajagiriya is a central suburb in the Colombo district, close to Colombo 7 and Battaramulla and on the Sri Jayawardenepura road. This page lists the new apartment projects in Rajagiriya on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Rajagiriya neighbourhood guide](/neighborhoods/rajagiriya), or browse [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/neighborhoods/rajagiriya", "/projects/colombo", "/projects/houses-for-sale-in-colombo"],
    extraKeywords: "apartments for sale in rajagiriya rajagiriya apartments rajagiriya condominium rajagiriya flats",
    filter: (project) => isApartment(project) && inTown("rajagiriya")(project),
  },
  "apartments-for-sale-in-dehiwala": {
    path: "/projects/apartments-for-sale-in-dehiwala",
    breadcrumbLabel: "Dehiwala",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Dehiwala" }],
    metaTitle: "Apartments for Sale in Dehiwala",
    metaDescription: "Apartments for sale in Dehiwala, Sri Lanka: new apartment projects near the coast and Colombo, with prices, floor plans, photos and developer details.",
    h1: "Apartments for Sale in Dehiwala",
    intro: "New apartment projects in Dehiwala, from developers, with current prices, floor plans and photos.",
    about: { title: "About apartments in Dehiwala", paragraphs: [
      "Dehiwala is a coastal suburb in the Colombo district, about 10 km south of the city centre and next to Mount Lavinia, with the railway and Galle Road running through it. This page lists the new apartment projects in Dehiwala on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Dehiwala neighbourhood guide](/neighborhoods/dehiwala), or browse [houses for sale in Dehiwala](/projects/houses-for-sale-in-dehiwala) and [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/neighborhoods/dehiwala", "/projects/houses-for-sale-in-dehiwala", "/projects/colombo"],
    extraKeywords: "apartments for sale in dehiwala dehiwala apartments dehiwala condominium dehiwala flats new apartments dehiwala",
    filter: (project) => isApartment(project) && inTown("dehiwala")(project),
  },
  "apartments-for-sale-in-mount-lavinia": {
    path: "/projects/apartments-for-sale-in-mount-lavinia",
    breadcrumbLabel: "Mount Lavinia",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Mount Lavinia" }],
    metaTitle: "Apartments for Sale in Mount Lavinia",
    metaDescription: "Apartments for sale in Mount Lavinia, Sri Lanka: new apartment projects near the beach, with prices, floor plans, photos and developer details.",
    h1: "Apartments for Sale in Mount Lavinia",
    intro: "New apartment projects in Mount Lavinia, from developers, with current prices, floor plans and photos.",
    about: { title: "About apartments in Mount Lavinia", paragraphs: [
      "Mount Lavinia is a beachside suburb in the Colombo district, about 12 km south of the city centre, known for its beach and good road and rail links to Colombo. This page lists the new apartment projects in Mount Lavinia on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Mount Lavinia neighbourhood guide](/neighborhoods/mount-lavinia), or browse [houses for sale in Mount Lavinia](/projects/houses-for-sale-in-mount-lavinia) and [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/neighborhoods/mount-lavinia", "/projects/houses-for-sale-in-mount-lavinia", "/projects/colombo"],
    extraKeywords: "apartments for sale in mount lavinia mount lavinia apartments mount lavinia condominium mount lavinia flats new apartments mount lavinia",
    filter: (project) => isApartment(project) && inTown("mount lavinia")(project),
  },
  "apartments-for-sale-in-wellawatte": {
    path: "/projects/apartments-for-sale-in-wellawatte",
    breadcrumbLabel: "Wellawatte",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Wellawatte" }],
    metaTitle: "Apartments for Sale in Wellawatte (Colombo 06)",
    metaDescription: "Apartments for sale in Wellawatte, Colombo 06: new apartment projects from developers, with prices, floor plans, photos and developer details.",
    h1: "Apartments for Sale in Wellawatte",
    intro: "New apartment projects in Wellawatte and the rest of Colombo 06, from developers, with current prices, floor plans and photos.",
    about: { title: "About apartments in Wellawatte", paragraphs: [
      "Wellawatte is the main neighbourhood of the Colombo 06 postcode, on the coast between Bambalapitiya and Dehiwala, with Galle Road and the coastal railway line running through it. This page lists the new apartment projects on LankaNewHomes in Wellawatte and the wider Colombo 06 area.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Wellawatte neighbourhood guide](/neighborhoods/wellawatte), or browse [apartments in Colombo 06](/projects/colombo/colombo-6), [apartments for sale in Dehiwala](/projects/apartments-for-sale-in-dehiwala) and [all new apartment projects in Colombo](/projects/colombo).",
    ] },
    relatedPaths: ["/neighborhoods/wellawatte", "/projects/colombo/colombo-6", "/projects/colombo"],
    extraKeywords: "apartments for sale in wellawatte apartment for sale wellawatte wellawatte apartments wellawatte flats colombo 06 apartments colombo 6 apartments new apartments wellawatte",
    filter: (project) => isApartment(project) && /wellawatt[ea]|colombo[\s-]*0?6\b/i.test(`${project.city ?? ""} ${project.location ?? ""}`),
  },
  "low-price-houses-for-sale-in-sri-lanka": {
    path: "/projects/low-price-houses-for-sale-in-sri-lanka",
    breadcrumbLabel: "Low Price Houses",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Low Price Houses" }],
    metaTitle: "Low Price Houses for Sale in Sri Lanka",
    metaDescription: "Low price houses for sale in Sri Lanka: the lower-priced new houses and villas from developers, with starting prices, floor plans and photos.",
    h1: "Low Price Houses for Sale in Sri Lanka",
    intro: "The lower-priced new houses, villas and townhouses from developers in Sri Lanka, with published starting prices, floor plans and photos.",
    about: { title: "About low price houses in Sri Lanka", paragraphs: [
      "This page lists the new houses, villas and townhouses on LankaNewHomes with a published starting price of Rs. 50 million or less, the lower-priced end of what developers are selling now. Sold-out and completed projects are left out. Prices are the developer's starting price for the smallest house type, so compare the land size in perches, the floor area and what is included, not just the headline figure.",
      "Open a listing to see its floor plans, sizes, location and status, and to check which houses are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or a payment plan: it goes straight to them, with no agent in between.",
      "Thinking of building instead? Compare [cheap land for sale in Sri Lanka](/land/cheap-land-for-sale-in-sri-lanka). For every price range, see [all new houses for sale in Sri Lanka](/projects/brand-new-houses-for-sale) or [cheap apartments for sale in Colombo](/projects/cheap-apartments-for-sale-in-colombo).",
    ] },
    relatedPaths: ["/projects/brand-new-houses-for-sale", "/land/cheap-land-for-sale-in-sri-lanka", "/projects/cheap-apartments-for-sale-in-colombo"],
    extraKeywords: "low price house for sale in sri lanka low price houses cheap houses for sale sri lanka affordable houses sri lanka budget house low budget house house for sale low price",
    filter: (project) => isHouseType(project) && !isCompleted(project) && String(project.status) !== "Sold Out" && project.startingPriceLkr > 0 && project.startingPriceLkr <= 50_000_000,
  },
  "luxury-houses-for-sale-in-sri-lanka": {
    path: "/projects/luxury-houses-for-sale-in-sri-lanka",
    breadcrumbLabel: "Luxury Houses",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Luxury Houses" }],
    metaTitle: "Luxury Houses for Sale in Sri Lanka",
    metaDescription: "Luxury houses for sale in Sri Lanka: new luxury houses and villas from developers in Colombo, the hills and the coast, with prices, floor plans and photos.",
    h1: "Luxury Houses for Sale in Sri Lanka",
    intro: "New luxury houses and villas from developers in Sri Lanka, from Colombo's suburbs to the hill country and the south coast, with prices, floor plans and photos.",
    about: { title: "About luxury houses in Sri Lanka", paragraphs: [
      "This page lists the new houses and villas on LankaNewHomes that developers sell as luxury villas, or that have a published starting price of Rs. 80 million or more. Sold-out projects are left out. They range from houses in gated communities around Colombo to villas in the hill country and on the south coast.",
      "Open a listing to see its floor plans, land and floor sizes, finishes and status. Before you reserve, ask the developer what is included in the price (pool, furniture, landscaping), the handover date and the title documents. Use the enquiry form on any listing: it goes straight to the developer, with no agent in between.",
      "See also [villas for sale in Sri Lanka](/projects/villas), [gated community houses](/projects/gated-community-houses-for-sale) and [luxury apartments for sale in Colombo](/projects/luxury-apartments-for-sale-in-colombo). Buying from overseas? Read the [guide for foreign buyers](/guides/foreigners-buying-property).",
    ] },
    relatedPaths: ["/projects/villas", "/projects/gated-community-houses-for-sale", "/projects/luxury-apartments-for-sale-in-colombo"],
    extraKeywords: "luxury house for sale in sri lanka luxury houses luxury homes sri lanka luxury villas for sale sri lanka high end houses premium houses modern luxury house",
    filter: (project) => isHouseType(project) && String(project.status) !== "Sold Out" && ((project.type ?? "").toLowerCase() === "luxury villas" || project.startingPriceLkr >= 80_000_000),
  },
  "houses-for-sale-in-nuwara-eliya": {
    path: "/projects/houses-for-sale-in-nuwara-eliya",
    breadcrumbLabel: "Nuwara Eliya",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Nuwara Eliya" }],
    metaTitle: "Houses & Apartments for Sale in Nuwara Eliya",
    metaDescription: "Houses and apartments for sale in Nuwara Eliya, Sri Lanka: new projects in the hill country, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Nuwara Eliya",
    intro: "New houses, villas and apartments for sale in Nuwara Eliya, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Nuwara Eliya", paragraphs: [
      "Nuwara Eliya is a hill-country town in the Central Province, about 1,870 metres above sea level, known for its cool climate, tea estates and Lake Gregory. Buyers here are usually looking for a holiday home, a retirement home or a property to let to visitors. This page lists the new houses, villas and apartment projects in Nuwara Eliya on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Nuwara Eliya district](/land/district/nuwara-eliya), or read the [Nuwara Eliya neighbourhood guide](/neighborhoods/nuwara-eliya).",
    ] },
    relatedPaths: ["/neighborhoods/nuwara-eliya", "/land/district/nuwara-eliya", "/projects/lakefront"],
    extraKeywords: "houses for sale in nuwara eliya house for sale nuwara eliya nuwara eliya houses nuwara eliya apartments apartments for sale in nuwara eliya nuwara eliya property for sale",
    filter: inTown("nuwara eliya"),
  },
  "houses-for-sale-in-ja-ela": {
    path: "/projects/houses-for-sale-in-ja-ela",
    breadcrumbLabel: "Ja-Ela",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Ja-Ela" }],
    metaTitle: "Houses & Apartments for Sale in Ja-Ela",
    metaDescription: "Houses and apartments for sale in Ja-Ela, Sri Lanka: new projects between Colombo and Negombo, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Ja-Ela",
    intro: "New houses, villas and apartments for sale in Ja-Ela, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Ja-Ela", paragraphs: [
      "Ja-Ela is a town in the Gampaha district, about 20 km north of Colombo on the Colombo to Negombo road, with its own interchange on the Colombo to Katunayake Expressway and a short drive to the airport. This page lists the new houses, villas and apartment projects in Ja-Ela on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Gampaha district](/land/district/gampaha), or read the [Ja-Ela neighbourhood guide](/neighborhoods/ja-ela).",
    ] },
    relatedPaths: ["/neighborhoods/ja-ela", "/land/district/gampaha", "/projects/houses-for-sale-in-negombo"],
    extraKeywords: "houses for sale in ja-ela house for sale ja-ela ja-ela houses ja-ela apartments apartments for sale in ja-ela ja-ela property for sale",
    filter: inTown("ja[- ]?ela"),
  },
  "houses-for-sale-in-jaffna": {
    path: "/projects/houses-for-sale-in-jaffna",
    breadcrumbLabel: "Jaffna",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Jaffna" }],
    metaTitle: "Houses & Apartments for Sale in Jaffna",
    metaDescription: "Houses and apartments for sale in Jaffna, Sri Lanka: new apartment and housing projects in the Northern Province, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Jaffna",
    intro: "New houses, villas and apartments for sale in Jaffna, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Jaffna", paragraphs: [
      "Jaffna is the capital of the Northern Province and the main city of the Jaffna peninsula. New apartment projects here are aimed at local families and at Sri Lankans overseas who want a home in the north. This page lists the new houses, villas and apartment projects in Jaffna on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Jaffna district](/land/district/jaffna), or read the [Jaffna neighbourhood guide](/neighborhoods/jaffna).",
    ] },
    relatedPaths: ["/neighborhoods/jaffna", "/land/district/jaffna", "/projects/brand-new-houses-for-sale"],
    extraKeywords: "houses for sale in jaffna house for sale jaffna jaffna houses jaffna apartments apartments for sale in jaffna jaffna property for sale",
    filter: inTown("jaffna"),
  },
  "houses-for-sale-in-wadduwa": {
    path: "/projects/houses-for-sale-in-wadduwa",
    breadcrumbLabel: "Wadduwa",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Wadduwa" }],
    metaTitle: "Houses & Apartments for Sale in Wadduwa",
    metaDescription: "Houses and apartments for sale in Wadduwa, Sri Lanka: new projects on the coast south of Colombo, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Wadduwa",
    intro: "New houses, villas and apartments for sale in Wadduwa, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Wadduwa", paragraphs: [
      "Wadduwa is a coastal town in the Kalutara district, about 35 km south of Colombo on Galle Road, between Panadura and Kalutara, with a long beach and a station on the coastal railway line. This page lists the new houses, villas and apartment projects in Wadduwa on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Kalutara district](/land/district/kalutara), or read the [Wadduwa neighbourhood guide](/neighborhoods/wadduwa).",
    ] },
    relatedPaths: ["/neighborhoods/wadduwa", "/land/district/kalutara", "/projects/beachfront"],
    extraKeywords: "houses for sale in wadduwa house for sale wadduwa wadduwa houses wadduwa apartments apartments for sale in wadduwa wadduwa property for sale",
    filter: inTown("wadduwa"),
  },
  "houses-for-sale-in-thalawathugoda": {
    path: "/projects/houses-for-sale-in-thalawathugoda",
    breadcrumbLabel: "Thalawathugoda",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Thalawathugoda" }],
    metaTitle: "Houses for Sale in Thalawathugoda",
    metaDescription: "Houses for sale in Thalawathugoda, Sri Lanka: new houses, villas and apartments near Colombo, with prices, floor plans, photos and developer details.",
    h1: "Houses for Sale in Thalawathugoda",
    intro: "New houses, townhouses, villas and apartments for sale in Thalawathugoda, from developers, with current prices, floor plans and photos.",
    about: { title: "About houses for sale in Thalawathugoda", paragraphs: [
      "Thalawathugoda is a residential suburb east of Colombo, near Battaramulla and the Parliament area, popular for new gated-community houses. This page lists the new houses, townhouses, villas and apartment projects in Thalawathugoda on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Thalawathugoda neighbourhood guide](/neighborhoods/thalawathugoda), or browse [gated community houses](/projects/gated-community-houses-for-sale) and [houses for sale in Colombo](/projects/houses-for-sale-in-colombo).",
    ] },
    relatedPaths: ["/neighborhoods/thalawathugoda", "/projects/gated-community-houses-for-sale", "/projects/houses-for-sale-in-colombo"],
    extraKeywords: "houses for sale in thalawathugoda thalawathugoda houses thalawathugoda villas thalawathugoda apartments luxury houses thalawathugoda",
    filter: inTown("thalawathugoda"),
  },
  "houses-for-sale-in-kadawatha": {
    path: "/projects/houses-for-sale-in-kadawatha",
    breadcrumbLabel: "Kadawatha",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Kadawatha" }],
    metaTitle: "Houses & Apartments for Sale in Kadawatha",
    metaDescription: "Houses and apartments for sale in Kadawatha, Sri Lanka: new projects near the expressway, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Kadawatha",
    intro: "New houses and apartments for sale in Kadawatha, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Kadawatha", paragraphs: [
      "Kadawatha is a town in the Gampaha district, about 15 km north of Colombo, at the Kadawatha interchange of the Colombo-Katunayake Expressway. This page lists the new houses and apartment projects in Kadawatha on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Looking for land? See [land for sale in Gampaha](/land/district/gampaha), or read the [Kadawatha neighbourhood guide](/neighborhoods/kadawatha).",
    ] },
    relatedPaths: ["/neighborhoods/kadawatha", "/land/district/gampaha", "/projects/brand-new-houses-for-sale"],
    extraKeywords: "houses for sale in kadawatha kadawatha houses kadawatha apartments kadawatha property for sale",
    filter: inTown("kadawatha"),
  },
  "houses-for-sale-in-piliyandala": {
    path: "/projects/houses-for-sale-in-piliyandala",
    breadcrumbLabel: "Piliyandala",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Piliyandala" }],
    metaTitle: "Houses & Apartments for Sale in Piliyandala",
    metaDescription: "Houses, villas and apartments for sale in Piliyandala, Sri Lanka: new projects south of Colombo, with prices, floor plans, photos and developer details.",
    h1: "Houses & Apartments for Sale in Piliyandala",
    intro: "New villas, houses and apartments for sale in Piliyandala, from developers, with current prices, floor plans and photos.",
    about: { title: "About property for sale in Piliyandala", paragraphs: [
      "Piliyandala is a suburb south of Colombo, in the Colombo district near Maharagama and Kesbewa, on the Colombo-Horana road. This page lists the new villa, house and apartment projects in Piliyandala on LankaNewHomes.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which units are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "For the area itself, see the [Piliyandala neighbourhood guide](/neighborhoods/piliyandala), or browse [houses for sale in Colombo](/projects/houses-for-sale-in-colombo).",
    ] },
    relatedPaths: ["/neighborhoods/piliyandala", "/projects/houses-for-sale-in-colombo", "/projects/villas"],
    extraKeywords: "houses for sale in piliyandala piliyandala houses piliyandala villas piliyandala apartments",
    filter: inTown("piliyandala"),
  },
  "pre-construction": {
    path: "/projects/pre-construction",
    breadcrumbLabel: "Pre-Construction",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Pre-Construction" }],
    metaTitle: "Pre-Construction & Off-Plan Projects in Sri Lanka",
    metaDescription: "Upcoming and pre-construction projects in Sri Lanka: off-plan apartments and homes you can reserve early, with prices, floor plans, payment plans and developer details.",
    h1: "Upcoming & Pre-Construction Condo Projects in Sri Lanka",
    intro: "Get ahead of the market with upcoming condo projects and off-plan property in Sri Lanka. These pre-construction condos let you lock in early pricing and choose your unit before launch, with new project announcements added as developers release plans.",
    about: { title: "Buying a home before it is built", paragraphs: [
      "A pre-construction (off-plan) home is one you reserve and pay for in stages while the building is still being planned or built. Developers usually offer earlier-stage buyers a wider choice of units and floors, and payment plans spread across the construction period.",
      "This page lists projects on LankaNewHomes that are not yet complete, including those coming soon and those under construction. Each listing shows the developer, location, expected completion where stated, floor plans and the payment plan the developer has shared.",
      "Before you commit, review the developer's track record on the listing and profile pages, ask for the project approvals and the sales agreement, and check how each payment is linked to construction progress. Enquiries sent from a listing reach the developer directly.",
    ] },
    relatedPaths: ["/projects", "/projects/colombo", "/guides/investment-property"],
    filter: (project) => project.status === "Coming Soon" || project.status === "Launching Soon",
  },
  colombo: {
    path: "/projects/colombo",
    breadcrumbLabel: "Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Colombo" }],
    metaTitle: "Apartments for Sale in Colombo: New Projects & Prices",
    metaDescription: "Apartments for sale in Colombo: new and ongoing projects from developers, with starting prices, floor plans, photos and locations across Colombo 1 to 15 and the suburbs.",
    h1: "New Apartment Projects in Colombo",
    intro: "Colombo is home to Sri Lanka's most active new-development real estate market. Browse ongoing apartment projects in Colombo, from city-centre condominiums to family-sized new builds, all with real pricing and availability.",
    about: { title: "About apartments for sale in Colombo", paragraphs: [
      "This page gathers the new apartment projects in Colombo on LankaNewHomes, from city-centre condominiums in Colombo 2, 3, 5 and 7 to family-sized buildings in the suburbs and the Port City. Open a project to see its floor plans, sizes, amenities, status and payment plan where the developer has published one.",
      "Browse by postcode: [Colombo 2](/projects/colombo/colombo-2), [Colombo 3](/projects/colombo/colombo-3), [Colombo 5](/projects/colombo/colombo-5), [Colombo 6](/projects/colombo/colombo-6) and [Colombo 7](/projects/colombo/colombo-7). Or by need: [luxury apartments](/projects/luxury-apartments-for-sale-in-colombo), [cheap apartments](/projects/cheap-apartments-for-sale-in-colombo), [brand new apartments](/projects/brand-new-apartments-for-sale-in-colombo) and [2 bedroom apartments](/projects/2-bedroom-apartments-for-sale-in-colombo).",
      "Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
    ] },
    extraKeywords: "apartments for sale in colombo colombo apartments new apartments colombo condominiums colombo flats colombo",
    relatedPaths: ["/projects/luxury", "/projects/pre-construction", "/projects/port-city-colombo"],
    filter: isInColombo,
  },
  luxury: {
    path: "/projects/luxury",
    breadcrumbLabel: "Luxury",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Luxury" }],
    metaTitle: "New Luxury Apartments & Condos in Sri Lanka",
    metaDescription: "Discover new luxury apartments and luxury condos for sale across Sri Lanka. Premium condominiums with high-end finishes, full amenity packages, and prime addresses.",
    h1: "New Luxury Apartments & Condos in Sri Lanka",
    intro: "For buyers seeking premium new condominiums anywhere in Sri Lanka, this collection features luxury apartments in Colombo, Sri Lanka and beyond, for sale with high-end finishes, full amenity packages, and addresses in the country's most sought-after neighbourhoods.",
    extraKeywords: "luxury apartments in colombo sri lanka luxury apartments colombo luxury apartments for sale sri lanka luxury condo sri lanka luxury condos for sale sri lanka luxury apartment condo luxury condominium sri lanka",
    relatedPaths: ["/projects/colombo", "/projects/branded-residences", "/projects/port-city-colombo"],
    filter: (project) => project.type === "Condominium" || project.type === "Apartments" || project.startingPriceLkr >= 40_000_000,
  },
  "branded-residences": {
    path: "/projects/branded-residences",
    breadcrumbLabel: "Branded Residences",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Branded Residences" }],
    metaTitle: "Branded Residences in Sri Lanka",
    metaDescription: "See branded residences in Sri Lanka developed with international hospitality and lifestyle brands, offering managed amenities and premium finishes.",
    h1: "Branded Residences in Sri Lanka",
    intro: "Branded residences pair private ownership with the amenities, service standards, and design of an established hospitality or lifestyle brand. Explore branded residence projects currently available in Sri Lanka.",
    about: { title: "What are branded residences?", paragraphs: [
      "Branded residences are homes designed, serviced or operated in partnership with a well-known hotel, hospitality or lifestyle brand. Owners typically get the building design and standards associated with that brand, and often access to services such as a front desk, housekeeping, concierge, fitness and wellness facilities, and shared dining or leisure spaces.",
      "On LankaNewHomes this page gathers new projects in Sri Lanka that carry a brand or hospitality-led positioning. Each listing shows the developer, location, current status, floor plans and payment plan where the developer has provided them, so you can compare projects side by side.",
      "Because the brand's services and fees differ from project to project, ask the developer exactly what is included, how the service charge works and whether a rental or management programme is offered. You can send an enquiry from any listing and it goes straight to the developer.",
    ] },
    relatedPaths: ["/projects/luxury", "/projects/beachfront", "/projects/port-city-colombo"],
    filter: (project) => textIncludes(project, "branded residence") || textIncludes(project, "branded residences"),
  },
  villas: {
    path: "/projects/villas",
    breadcrumbLabel: "Villas",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Villas" }],
    metaTitle: "Villas for Sale in Sri Lanka: New Villa Developments",
    metaDescription: "Villas for sale in Sri Lanka: browse new villa developments, including luxury beach villas for sale. Compare new build homes with private gardens, pools, and modern layouts across the island.",
    h1: "New Villa Developments in Sri Lanka",
    intro: "Looking for a new build home rather than an apartment? These new villa developments in Sri Lanka offer private gardens, standalone layouts, and often pool access, from coastal towns to Colombo's suburbs. Looking for a luxury beach villa for sale in Sri Lanka? Start with the coastal villas here, then see the beachfront collection.",
    extraKeywords: "villas for sale sri lanka villa for sale sri lanka luxury villas for sale sri lanka luxury beach villa for sale in sri lanka luxury beach villa beach villa for sale sri lanka beach villas villa near beach",
    about: { title: "Buying a villa in Sri Lanka", paragraphs: [
      "A villa here is a standalone or semi-detached new-build home with its own garden, and often a private pool or shared pool access, as opposed to an apartment in a tower. This page gathers the new villa developments on LankaNewHomes, from coastal towns such as Galle to Colombo's suburbs.",
      "Open a project to see its floor plans, sizes, amenities and status, and to check which villas are still available. Use the enquiry form on any listing to ask the developer about prices, a site visit or availability: it goes straight to them, with no agent in between.",
      "Also see [houses for sale in Galle](/projects/houses-for-sale-in-galle), [beachfront homes](/projects/beachfront) and our guide for [foreign buyers](/guides/foreigners-buying-property).",
    ] },
    relatedPaths: ["/projects/beachfront", "/projects/houses-for-sale-in-galle", "/projects/brand-new-houses-for-sale"],
    filter: (project) => project.type === "Villas",
  },
  beachfront: {
    path: "/projects/beachfront",
    breadcrumbLabel: "Beachfront",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Beachfront" }],
    metaTitle: "Beachfront Condos & Resort Residences",
    metaDescription: "Explore beachfront condo developments and new resort residences in Sri Lanka, from Galle to the east coast, with ocean views and resort-style amenities.",
    h1: "Beachfront Condo Developments in Sri Lanka",
    intro: "From the south coast to the east, these beachfront condo developments and new resort residences in Sri Lanka offer ocean views, resort-style amenities, and strong rental potential for investors.",
    about: { title: "Beachfront apartments in Sri Lanka", paragraphs: [
      "Beachfront apartments in Sri Lanka are found along the south, west and east coasts. On the west coast, [Oceanista Residencies](/projects/oceanista-panadura) is a nine-storey building of beachfront apartments in Panadura, Sri Lanka, near Wadduwa, with one-, two- and three-bedroom units.",
      "Each listing on this page shows the developer, location, status and floor plans where available. You can send an enquiry from any listing and it goes straight to the developer.",
    ] },
    relatedPaths: ["/projects/villas", "/guides/investment-property", "/guides/foreigners-buying-property"],
    filter: (project) => BEACH_LOCATIONS.some((town) => (project.city ?? "").toLowerCase().includes(town) || (project.location ?? "").toLowerCase().includes(town)) || textIncludes(project, "beach") || textIncludes(project, "resort"),
  },
  lakefront: {
    path: "/projects/lakefront",
    breadcrumbLabel: "Lakefront",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Lakefront" }],
    metaTitle: "Lakefront Apartments & Homes in Sri Lanka",
    metaDescription: "Explore new lakefront apartments, residences and villas in Sri Lanka with lake views, from Nuwara Eliya and Kandy to Colombo's Beira Lake, with prices, floor plans and photos.",
    h1: "Lakefront Homes in Sri Lanka",
    intro: "New lakefront apartments, residences and villas in Sri Lanka, from hill-country lakes to Colombo's Beira Lake. Each project on this page sits beside, faces or overlooks a lake or reservoir.",
    about: { title: "Lakefront apartments and villas in Sri Lanka", paragraphs: [
      "Lakefront living in Sri Lanka ranges from hotel residences on Gregory Lake in Nuwara Eliya to apartments with Beira Lake views in Colombo. [Lakefront Residencies](/projects/lakefront-residencies) overlooks Gregory Lake in Nuwara Eliya, with studio to four-bedroom apartments and duplexes. [Mantra Kandy](/projects/mantra-kandy) offers wellness villas above the Victoria Reservoir in Digana with lake and mountain views, and [Prime Kadawatha](/projects/prime-kadawatha) is set beside a lake and paddy fields on Gonahena Road in Kadawatha.",
      "In Colombo, [Vauxhall DSTRCT](/projects/vauxhall-dstrct) lists Beira Lake and Lotus Tower among its unit views. Each listing on this page shows the developer, location, status and floor plans where available. You can send an enquiry from any listing and it goes straight to the developer.",
    ] },
    relatedPaths: ["/projects/beachfront", "/projects/luxury", "/projects/villas"],
    extraKeywords: "lake lakeside lake view lake views waterfront reservoir",
    // Words a listing uses when it really is on or facing a lake. A street named "Lake Road" or "Lake Drive" does not count.
    filter: (project) => /lake ?front|lakeside|lake views?|lake and mountain views|overlooking (?:a |the )?(?:[a-z]+ )?lake\b|beside (?:a |the )?lake\b|facing (?:[a-z]+ )?lake\b|beira lake/i.test(`${project.name} ${project.summary} ${project.description} ${project.location}`),
  },
  "serviced-apartments": {
    path: "/projects/serviced-apartments",
    breadcrumbLabel: "Serviced Apartments",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Serviced Apartments" }],
    metaTitle: "New Serviced Apartments in Sri Lanka",
    metaDescription: "Find new serviced apartments in Sri Lanka with hotel-style management, housekeeping, and amenities — ideal for investors and short-stay buyers.",
    h1: "New Serviced Apartments in Sri Lanka",
    intro: "New serviced apartments in Sri Lanka combine private ownership with hotel-style management, housekeeping, and shared amenities — a popular choice for investors targeting short-stay rental income.",
    about: { title: "About serviced apartments", paragraphs: [
      "Serviced apartments are residences that come with hotel-style support such as reception, housekeeping, security and shared facilities. They suit owners who want a low-maintenance home in the city, and some projects also offer a managed rental option for when the owner is away.",
      "This page gathers serviced and hospitality-style apartment projects listed on LankaNewHomes. Each listing includes the developer, location, status, floor plans and payment plan where available, so you can compare what is on offer in different parts of Sri Lanka.",
      "Service levels and charges vary between projects. Ask the developer what the monthly service charge covers, who operates the building, and whether a rental programme is available, then send your enquiry directly from the listing page.",
    ] },
    relatedPaths: ["/guides/investment-property", "/projects/luxury", "/projects/branded-residences"],
    filter: (project) => textIncludes(project, "serviced apartment"),
  },
  "port-city-colombo": {
    path: "/projects/port-city-colombo",
    breadcrumbLabel: "Port City Colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "New Projects", href: "/projects" }, { label: "Port City Colombo" }],
    metaTitle: "Port City Colombo New Apartments",
    metaDescription: "Browse Port City Colombo apartments and new developments in Sri Lanka's flagship waterfront district, with pricing and availability.",
    h1: "Port City Colombo Apartments",
    intro: "Port City Colombo is Sri Lanka's flagship waterfront development district. Browse Port City Colombo apartments and new project launches as they become available.",
    about: { title: "About Port City Colombo", paragraphs: [
      "Port City Colombo is a large waterfront development built on land reclaimed from the sea beside Galle Face in Colombo. It is planned as a new city district with residential towers, offices, retail, hotels and public spaces, and it operates as a special economic zone.",
      "This page lists new residential projects in and around Port City Colombo that are listed on LankaNewHomes. Every listing shows its developer, status, floor plans and payment plan where provided, and you can enquire with the developer directly from the listing page.",
      "If you are considering a purchase here, ask the developer about the tenure and ownership terms that apply to the project, the expected completion timeline, and how payments are staged, since conditions can differ from a conventional Colombo apartment purchase.",
    ] },
    relatedPaths: ["/projects/luxury", "/projects/branded-residences", "/guides/golden-visa"],
    filter: (project) => textIncludes(project, "port city"),
  },
};

export const allProjectCategories = Object.values(projectCategories);

// Every route that renders ListingPageBody (list+map view) — used to gate
// the map sidebar's rail-width offset on the header/breadcrumb, which
// otherwise render on every page on the site, not just these. Exact match
// only: a prefix check would also match detail pages like /projects/[slug]
// or /land/[slug], which never render the rail.
export const mapSidebarRoutes: string[] = ["/projects", "/land", "/search", ...allProjectCategories.map((category) => category.path)];

export type SearchablePage = { label: string; path: string; keywords: string };

// Powers the "Pages" suggestions in the listing search bar (src/components/
// marketplace/listing-page.tsx) — typing e.g. "pre" or "luxury" jumps
// straight to the matching category page instead of only filtering the
// projects already loaded on the current page.
// Extra words people type for each collection page (header and home search suggestions).
const searchSynonyms: Record<string, string> = {
  "/projects/luxury": "luxury premium high end upscale",
  "/projects/beachfront": "beachfront beach sea ocean seafront coastal",
  "/projects/lakefront": "lakefront lake lakeside lake view waterfront reservoir",
  "/projects/villas": "villa villas",
  "/projects/pre-construction": "pre construction precon pre con off plan offplan upcoming",
  "/projects/serviced-apartments": "serviced apartment hotel managed",
  "/projects/branded-residences": "branded residence residences hotel",
  "/projects/colombo": "colombo apartments city",
};

export const searchablePages: SearchablePage[] = [
  { label: "New Projects", path: "/projects", keywords: "new projects all projects new homes" },
  ...allProjectCategories.map((category) => ({
    label: category.h1,
    path: category.path,
    keywords: `${category.breadcrumbLabel} ${category.h1} ${category.extraKeywords ?? ""} ${searchSynonyms[category.path] ?? ""}`.toLowerCase().trim(),
  })),
  { label: "Land for Sale in Sri Lanka", path: "/land", keywords: "land lands plot plots" },
  { label: "Best Land for Sale in Colombo", path: "/land/best-land-for-sale-in-colombo", keywords: "best land for sale in colombo land colombo plots plot colombo land for sale colombo district" },
  { label: "Cheap Land for Sale in Sri Lanka", path: "/land/cheap-land-for-sale-in-sri-lanka", keywords: "cheap land for sale sri lanka low price land affordable plots lowest price per perch" },
  { label: "1 Acre Land for Sale in Sri Lanka", path: "/land/1-acre-land-for-sale-in-sri-lanka", keywords: "1 acre land for sale in sri lanka one acre land price acre 160 perches" },
  { label: "Rural Land for Sale in Sri Lanka", path: "/land/rural-land-for-sale-in-sri-lanka", keywords: "rural land for sale in sri lanka village land countryside land outside colombo" },
  { label: "Farm Land for Sale in Sri Lanka", path: "/land/farm-land-for-sale-in-sri-lanka", keywords: "farm land for sale in sri lanka agricultural land coconut land paddy land plantation" },
];

// Crawlable links from a project page to the category pages it belongs to (Search Console 2026-12-15: /projects/brand-new-houses-for-sale and
// /projects/pre-construction sit at position 17 and had almost no links in). A page is only linked when the project really is in it, so no link
// goes to an empty page. Brand new houses and pre-construction come first, then the other categories, at most 6.
const OFF_PLAN_STATUSES = ["Coming Soon", "Launching Soon", "Under Construction"];
export function relatedCategoryLinks(project: Project, limit = 6): { label: string; href: string }[] {
  const priority = ["brand-new-houses-for-sale", "pre-construction"];
  const keys = Object.keys(projectCategories);
  const matches = keys.filter((key) => {
    if (key === "pre-construction") return OFF_PLAN_STATUSES.includes(project.status as string);
    try { return projectCategories[key].filter(project); } catch { return false; }
  });
  const ordered = [...priority.filter((key) => matches.includes(key)), ...matches.filter((key) => !priority.includes(key))];
  return ordered.slice(0, limit).map((key) => ({ label: projectCategories[key].h1, href: projectCategories[key].path }));
}

export function buildCategoryMetadata(category: ProjectCategory): Metadata {
  return withSocial({
    title: category.metaTitle,
    description: category.metaDescription,
    alternates: {
      canonical: category.path,
    },
  });
}
