import type { Metadata } from "next";
import { withSocial, type BreadcrumbEntry } from "@/lib/seo";

export type GuideSection = { heading: string; body: string };
export type GuideFaq = { question: string; answer: string };

export type Guide = {
  slug: string;
  path: string;
  breadcrumbs: BreadcrumbEntry[];
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
  relatedPaths: string[];
};

export const guides: Record<string, Guide> = {
  "foreigners-buying-property": {
    slug: "foreigners-buying-property",
    path: "/guides/foreigners-buying-property",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "Foreigners Buying Property" }],
    metaTitle: "Can Foreigners Buy Property in Sri Lanka?",
    metaDescription: "Can foreigners buy property in Sri Lanka? Not land by transfer, but a condo paid from abroad, a 99-year lease, a gift or dual citizenship can work.",
    h1: "Can Foreigners Buy Property in Sri Lanka?",
    intro: "Partly. Under the Land (Restrictions on Alienation) Act, No. 38 of 2014, land cannot be transferred to a foreigner, and a transfer that breaks the Act is void. The Act lists exemptions, and four of them matter to a foreign buyer: a condominium unit paid for from abroad, a lease of up to 99 years, land received from a relative, and dual citizenship. This guide explains each one in plain words. It is general information, not legal advice, so have your own attorney-at-law confirm the current position before you pay.",
    sections: [
      {
        heading: "What the law says",
        body: "Section 2 of the Act prohibits the transfer of land in Sri Lanka to a foreigner, to a Sri Lankan company in which foreign shareholding is 50% or more, and to a foreign company, unless an exemption applies. A transfer that breaks the Act is void and has no effect in law (section 18), and the Registrar of Lands will not register it unless satisfied that it complies (section 4).",
      },
      {
        heading: "Buying a condominium unit",
        body: "A condominium parcel is exempt if the entire value is paid up front as an inward foreign remittance before the deed of transfer is signed (section 3(1)(b)). The condition is about how the money arrives: in full, from abroad, before the deed. The consolidated text of the Act does not set a floor level, so do not rely on the older idea that only units on the 4th floor or higher can be bought. Ask your attorney whether any current condition applies to the unit you want. If you pay a developer in stages, ask when the deed is signed and how the payment plan fits the rule. A house or villa on its own plot is land, so this exemption covers it only if it is sold as a condominium parcel.",
      },
      {
        heading: "Leasing land for up to 99 years",
        body: "The Act allows land to be leased to a foreigner, a foreign company or a company that is 50% or more foreign-owned, but caps the lease at 99 years (section 5). A lease is not ownership: when it ends, the land goes back to the owner. The Land Lease Tax of 15% of the total rent does not apply to leases signed on or after 1 January 2016 (sections 5A and 6). Check that the lessor really owns the land and that the lease is registered.",
      },
      {
        heading: "Land from a relative",
        body: "Land transferred by gift, will or inheritance to a foreign next of kin of the owner is exempt (section 3(1)(d)). A sale is not on that list, even at a family price. The notary certifies the relationship and the Registrar registers the deed on that certificate. The Act applies to every later transfer of the land too (section 3(4)), so your own buyer must be a citizen or fit an exemption.",
      },
      {
        heading: "Dual citizenship",
        body: "Land transferred to a dual citizen within the meaning of the Citizenship Act is exempt (section 3(1)(e)), so a dual citizen can buy land and houses on the same terms as any citizen. Wait until citizenship is granted before you sign a land deed, and ask your attorney to confirm your status in writing. Until then, treat yourself as a foreigner for land.",
      },
      {
        heading: "Can a company or a Sri Lankan co-owner buy it for you?",
        body: "The Act closes the obvious shortcuts. A Sri Lankan company that is 50% or more foreign-owned is treated like a foreigner. A company under 50% can buy, but its foreign shareholding must stay under 50% for 20 years from the transfer or the transfer becomes void (section 2(2)), and its secretary must report to the Registrar of Lands every six months (section 4). If a Sri Lankan citizen buys land in their own name, it is theirs in law, not yours. Take your own attorney's written advice before any arrangement of this kind.",
      },
      {
        heading: "The buying process",
        body: "Reserve a unit with the developer, sign a sale and purchase agreement, and have your own attorney check the title and the exemption the deed relies on. For a condominium unit, ask your bank and your attorney what proof they want that the whole price arrived as an inward foreign remittance, dated before the deed. Then register the deed or lease at the Land Registry. Pay only by bank transfer to the account named in the agreement.",
      },
    ],
    faqs: [
      { question: "Can foreigners buy a condo in Sri Lanka?", answer: "Yes, if the condominium unit is paid for in full by an inward foreign remittance before the deed is signed (section 3(1)(b) of the Land (Restrictions on Alienation) Act). Ask your attorney to confirm the current conditions for your unit." },
      { question: "Is there a 4th floor rule for foreign buyers?", answer: "The consolidated text of the Act sets no floor level. You may still read about a 4th floor rule elsewhere, so ask your attorney whether any current condition applies to the unit you want." },
      { question: "Can a foreigner buy land in Sri Lanka?", answer: "Not by a transfer: the Act bars transfers of land to foreigners. A foreigner can lease land for up to 99 years, receive land from a relative by gift or inheritance, or buy land after becoming a dual citizen." },
      { question: "Can a foreigner buy through a Sri Lankan company?", answer: "Not if the company is 50% or more foreign-owned, which the Act treats as a foreigner. A company under 50% foreign-owned must keep it that way for 20 years or the transfer becomes void. Take your attorney's written advice first." },
    ],
    relatedPaths: ["/guides/investment-property", "/guides/golden-visa", "/projects/luxury", "/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad", "/blog/buying-land-in-sri-lanka-with-a-foreign-passport", "/blog/buy-property-in-sri-lanka-from-overseas", "/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka", "/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka"],
  },
  "investment-property": {
    slug: "investment-property",
    path: "/guides/investment-property",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "Investment Property" }],
    metaTitle: "Investment Property Guide for Sri Lanka",
    metaDescription: "A guide to buying investment condos in Sri Lanka, covering rental yields, new construction real estate, and how to evaluate new development projects.",
    h1: "Investment Property Guide: Sri Lanka",
    intro: "Sri Lanka's new construction real estate market offers a growing range of investment condos, from city-centre apartments to resort-style residences. This guide covers what to evaluate before buying an investment condo in Sri Lanka.",
    sections: [
      {
        heading: "Why buy pre-construction",
        body: "Buying during the pre-construction phase of a new development typically secures the lowest per-square-foot price, with value often appreciating by handover. Combined with staged payment plans, this makes new construction in Sri Lanka real estate an accessible entry point for first-time investors.",
      },
      {
        heading: "Rental demand and yields",
        body: "Colombo apartments near business districts and beachfront or resort-style residences in tourist areas tend to see the strongest rental demand, whether for long-term tenants or short-stay guests. Serviced apartments in particular are built with rental management in mind.",
      },
      {
        heading: "What to check before buying",
        body: "Review the developer's track record on past projects, the payment plan structure, expected completion year, and whether a foreign buyer can own the unit, which for a condominium unit means paying the full price from abroad before the deed. Compare pricing across similar new development projects before committing.",
      },
    ],
    faqs: [
      { question: "Is Sri Lanka a good place to buy investment property?", answer: "Sri Lanka's new-build condo market offers relatively low entry prices compared to other South and Southeast Asian markets, with rental demand concentrated in Colombo and coastal tourist areas." },
      { question: "What is a typical payment plan for new construction?", answer: "Most developers use a staged payment plan — a down payment at reservation, progress payments tied to construction milestones, and a balance due at handover." },
    ],
    relatedPaths: ["/guides/foreigners-buying-property", "/projects/pre-construction", "/projects/beachfront", "/blog/managing-your-sri-lanka-home-from-abroad"],
  },
  "golden-visa": {
    slug: "golden-visa",
    path: "/guides/golden-visa",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "Golden Visa" }],
    metaTitle: "Sri Lanka Golden Visa Property Guide",
    metaDescription: "How the Sri Lanka golden visa property route works — residency-by-investment thresholds, eligible property types, and the application process.",
    h1: "Sri Lanka Golden Visa Property Guide",
    intro: "Sri Lanka's residency-by-investment programme allows qualifying property investment to support long-term visa status. This guide explains how the golden visa Sri Lanka property route works.",
    sections: [
      {
        heading: "How the programme works",
        body: "Foreign nationals who invest above the government-set threshold in qualifying real estate — typically new condominium or apartment purchases — can apply for extended residency status, renewable in line with continued ownership of the property.",
      },
      {
        heading: "Eligible property types",
        body: "Condominium units in registered developments, paid for in full from abroad before the deed, are the most straightforward qualifying purchases. Buyers should confirm current thresholds and eligible project status with an immigration advisor before committing, as investment minimums are set by government policy and can change.",
      },
    ],
    faqs: [
      { question: "Does buying property in Sri Lanka grant residency?", answer: "Qualifying property investment above the government-set threshold can support a residency application under Sri Lanka's investment-based visa routes — confirm current thresholds with an immigration advisor, as policy can change." },
      { question: "What property qualifies for the golden visa route?", answer: "New condominium units eligible for foreign freehold ownership are the most common qualifying purchase; land and lower-floor units generally do not qualify directly." },
    ],
    relatedPaths: ["/guides/foreigners-buying-property", "/projects/luxury", "/projects/port-city-colombo", "/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad"],
  },
  "apartment-prices-in-colombo": {
    slug: "apartment-prices-in-colombo",
    path: "/guides/apartment-prices-in-colombo",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "Apartment Prices in Colombo" }],
    metaTitle: "Apartment Prices in Colombo: New Projects 2026",
    metaDescription: "What new apartments cost in Colombo by area: lowest, typical and highest starting prices for Colombo 2, 5, 7, 8 and nearby, with listings in each price range.",
    h1: "Apartment Prices in Colombo",
    intro: "What new apartments cost in Colombo, area by area. The numbers below come straight from developer listings on LankaNewHomes, so they move when prices change. Pick a price range to see the projects in it.",
    sections: [],
    faqs: [
      { question: "How much does a new apartment cost in Colombo?", answer: "On LankaNewHomes, new apartments in Colombo start from about Rs. 30 million in Colombo 14 and Rs. 60 million in Colombo 2, and go above Rs. 300 million for the most premium Colombo 7 projects. See the table above for each area." },
      { question: "Which Colombo area has the cheapest new apartments?", answer: "Of the projects listed here, Colombo 14 has the lowest starting prices, followed by Rajagiriya and Colombo 2. The table above ranks every area by its lowest starting price." },
      { question: "Are these final prices?", answer: "No. They are starting prices for the smallest unit that a developer advertises. Developers change prices, so check the current price on the listing or with the developer." },
      { question: "Can foreigners buy these apartments?", answer: "Yes, if the whole price is paid by an inward foreign remittance before the deed is signed. See the foreign buyer guide for the full rules." },
    ],
    relatedPaths: ["/projects/cheap-apartments-for-sale-in-colombo", "/projects/luxury-apartments-for-sale-in-colombo", "/projects/colombo", "/guides/foreigners-buying-property", "/guides/investment-property"],
  },
  "buy-land-in-sri-lanka": {
    slug: "buy-land-in-sri-lanka",
    path: "/guides/buy-land-in-sri-lanka",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "Buy Land in Sri Lanka" }],
    metaTitle: "Buy Land in Sri Lanka: Guide for Overseas Buyers",
    metaDescription: "How to buy land in Sri Lanka from overseas: what foreigners can own, the lease and company routes, checks on the deed, and where to find plots for sale.",
    h1: "Buy Land in Sri Lanka as an Overseas Buyer",
    intro: "Sri Lankans living abroad and foreign buyers both ask the same thing: can I buy land in Sri Lanka, and how? This guide covers the ownership rules, the usual routes, and the checks to make before you pay.",
    sections: [
      {
        heading: "Who can own freehold land",
        body: "Sri Lankan citizens can own freehold land. Under the Land (Restrictions on Alienation) Act, a transfer of freehold land to a foreign person, or to a company with majority foreign ownership, is generally taxed at 100 percent of the value, which in practice blocks direct purchase. Rules and exemptions change, so confirm the current position with a Sri Lankan lawyer before you commit.",
      },
      {
        heading: "Routes open to foreign buyers",
        body: "Foreign buyers can take a lease of up to 99 years, receive land from a relative by gift or inheritance, or buy a condominium unit paid for in full from abroad before the deed. Sri Lankan citizens and dual citizens can buy land directly. For a first purchase, many overseas buyers choose an apartment, because the title is simpler.",
      },
      {
        heading: "Checks before you pay",
        body: "Ask a lawyer to trace the title back at least 30 years, confirm the survey plan matches the plot on the ground, and check for mortgages, road-widening notices and access to a public road. Never pay a full price before the title has been checked. Prices are quoted per perch (1 perch is about 25.3 square metres).",
      },
      {
        heading: "Where to find plots",
        body: "Browse plots by town on LankaNewHomes, for example land for sale in Homagama, Malabe, Kadawatha, Piliyandala, Horana and Kaduwela. Each listing shows the size in perches, the price per perch and the seller's contact details.",
      },
    ],
    faqs: [
      { question: "Can a foreigner buy land in Sri Lanka?", answer: "Not by a transfer: the Land (Restrictions on Alienation) Act bars transfers of land to foreigners. Foreigners can lease land for up to 99 years, receive land from a relative by gift or inheritance, buy a condominium unit paid for from abroad, or buy land after becoming dual citizens. Confirm current rules with a lawyer." },
      { question: "Can Sri Lankans living abroad buy land?", answer: "Yes. Sri Lankan citizens living overseas can buy land the same way as residents, usually by sending money through a bank and appointing a lawyer or power of attorney." },
      { question: "How is land priced in Sri Lanka?", answer: "Land is priced per perch. A perch is about 25.3 square metres, so a 10-perch plot is about 253 square metres. Price per perch varies widely between Colombo and other towns." },
    ],
    relatedPaths: ["/land", "/guides/foreigners-buying-property", "/guides/investment-property", "/projects/colombo", "/blog/buy-new-or-build-your-own-home-in-sri-lanka", "/blog/how-to-avoid-land-fraud-in-sri-lanka"],
  },
  "house-prices-in-sri-lanka": {
    slug: "house-prices-in-sri-lanka",
    path: "/guides/house-prices-in-sri-lanka",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Guides", href: "/guides" }, { label: "House Prices in Sri Lanka" }],
    metaTitle: "House Prices in Sri Lanka: New Homes by Town",
    metaDescription: "What new houses and villas cost in Sri Lanka by town: lowest, typical and highest starting prices for Thalawathugoda, Negombo, Kottawa and more, with listings.",
    h1: "House Prices in Sri Lanka",
    intro: "What new houses and villas cost in Sri Lanka, town by town. The numbers come straight from developer listings on LankaNewHomes, so they move when prices change. Pick a price range to see the homes in it.",
    sections: [],
    faqs: [
      { question: "How much does a new house cost in Sri Lanka?", answer: "On LankaNewHomes, new houses and villas start from about Rs. 19.5 million in Kadawatha and Rs. 22 million in Kalutara, and rise above Rs. 100 million for larger homes in Thalawathugoda, Negombo and Digana. See the table above for each town." },
      { question: "Are these final prices?", answer: "No. They are starting prices for the smallest or first house a developer advertises. Developers change prices, so check the listing or ask the developer." },
      { question: "Can foreigners buy a house in Sri Lanka?", answer: "Land cannot be transferred to a foreigner, so a house on its own plot is normally taken on a lease of up to 99 years, or bought by a dual citizen. Condominium units paid for from abroad before the deed are exempt. See the buying guides for details." },
    ],
    relatedPaths: ["/projects/houses-for-sale-in-colombo", "/projects/villas", "/guides/buy-land-in-sri-lanka", "/guides/foreigners-buying-property", "/guides/apartment-prices-in-colombo"],
  },
};

export function buildGuideMetadata(guide: Guide): Metadata {
  return withSocial({
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: {
      canonical: guide.path,
    },
  }, { type: "article" });
}
