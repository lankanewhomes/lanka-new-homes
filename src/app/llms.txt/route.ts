import { getAllProjects } from "@/lib/project-store";
import { getAllLands } from "@/lib/land-store";
import { getAllDevelopers } from "@/lib/developer-store";
import { getAllNeighborhoods } from "@/lib/neighborhood-store";
import { getSiteUrl } from "@/lib/seo";
import type { Project } from "@/types";

// /llms.txt — a plain-text map of the site for AI assistants (ChatGPT, Claude, Perplexity, Grok, Gemini).
// Built from the live data, so new listings appear without anyone editing a file. Only facts that are stored
// on the listing itself (name, place, developer, status); nothing is estimated.
export const revalidate = 3600;

const clean = (value: string | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
const moneyOf = (p: Project) => (p.priceCurrency === "USD" ? `USD ${Math.round(p.startingPriceLkr / (p.lkrPerUsd || 330.716)).toLocaleString("en-US")}` : `Rs. ${Math.round(p.startingPriceLkr).toLocaleString("en-LK")}`);

export async function GET() {
  const site = getSiteUrl();
  const [projects, lands, developers, neighborhoods] = await Promise.all([
    getAllProjects().catch(() => []),
    getAllLands().catch(() => []),
    getAllDevelopers().catch(() => []),
    getAllNeighborhoods().catch(() => []),
  ]);

  const lines: string[] = [
    "# LankaNewHomes",
    "",
    "> LankaNewHomes is Sri Lanka's marketplace for new homes: apartments, houses, villas and land from developers and builders, listed directly by them. Every project page has photos, floor plans, payment plans, amenities, nearby places and a map, and buyers can enquire with the developer directly. Listing is free for developers.",
    "",
    "## Key pages",
    `- [All new projects](${site}/projects): search and filter every listed project`,
    `- [Land for sale](${site}/land): residential plots and land projects`,
    `- [Developers](${site}/developers): the directory of property developers`,
    `- [Neighbourhood guides](${site}/neighborhoods): area guides with landmarks and the projects in each area`,
    `- [Guides](${site}/guides): buying guides for new homes in Sri Lanka`,
    `- [Before buying land in Sri Lanka](${site}/blog/before-buying-land-in-sri-lanka): short guide to perches, deeds, survey plans, title checks and building approvals`,
    `- [Questions to ask a developer before you buy](${site}/blog/questions-to-ask-before-buying-a-home-in-sri-lanka): deeds, payment schedules, build progress, finishes and late handover`,
    `- [Land, apartment or house in Sri Lanka](${site}/blog/land-apartment-or-house-in-sri-lanka): cost, work and risk of each choice`,
    `- [Sri Lanka dual citizenship: how to apply, cost and the 2026 rules](${site}/blog/sri-lanka-dual-citizenship-new-rules-2026): online applications, the age limit for children, fees, the seven ways to qualify and what it means for home buyers`,
    `- [Moving back to Sri Lanka after years abroad](${site}/blog/moving-back-to-sri-lanka-after-years-abroad): citizenship status, tax residency, bank accounts, where to live, ready homes or land, title checks, Customs allowances and paying from abroad`,
    `- [Retiring in Sri Lanka: a guide for Sri Lankans abroad](${site}/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad): citizenship status, healthcare, how income reaches you, where to live, retirement communities and what to check in a home`,
    `- [Buy property in Sri Lanka from overseas: 7 steps](${site}/blog/buy-property-in-sri-lanka-from-overseas): status, what to buy, seeing it from abroad, your own attorney, power of attorney rules, paying from abroad and the deed`,
    `- [10 mistakes Sri Lankans abroad make buying property in Sri Lanka](${site}/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka): land and your passport, your own lawyer, renders, power of attorney, payments, building approvals, costs and tax`,
    `- [How to buy land in Sri Lanka safely and avoid fraud](${site}/blog/how-to-avoid-land-fraud-in-sri-lanka): warning signs of land fraud, Land Registry extracts and title checks in order, registered deeds vs title registration (Bim Saviya), caveats for owners abroad`,
    `- [Buy new or build your own home in Sri Lanka](${site}/blog/buy-new-or-build-your-own-home-in-sri-lanka): three routes for Sri Lankans abroad (buy completed, buy before it is finished, build), UDA approval, permit and Certificate of Conformity rules, land price per perch by district and a build cost estimator`,
    `- [Managing your Sri Lanka home from abroad](${site}/blog/managing-your-sri-lanka-home-from-abroad): who looks after it, caretaker agreements and the ten-year possession rule, apartment Management Corporation charges, renting it out, bills, power of attorney, repairs and checks from overseas`,
    `- [What to look for in a retirement home in Sri Lanka](${site}/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka): cottages, apartments and care homes, safety on your feet, how fast help can reach you, power and water cuts, monthly costs, care-home registration and a checklist for your visit`,
    `- [Holiday home in Sri Lanka: beach, hills or hometown](${site}/blog/best-places-to-buy-a-holiday-home-in-sri-lanka): how to choose where to buy, travel time, weather, building rules, renting it out and checks before you pay`,
    `- [Buying land in Sri Lanka with a foreign passport](${site}/blog/buying-land-in-sri-lanka-with-a-foreign-passport): what the Land (Restrictions on Alienation) Act bars and the four lawful routes: dual citizenship, a condominium unit, a lease up to 99 years, and a gift or inheritance`,
    `- [For developers](${site}/for-developers): how developers list projects`,
    `- [About](${site}/about)`,
    `- [Contact](${site}/contact)`,
    "",
    "## Developers",
    ...developers.map((d) => `- [${clean(d.name)}](${site}/developers/${d.slug})${d.location ? `: ${clean(d.location)}` : ""}`),
    "",
    "## Projects",
    ...projects
      .filter((p) => p.slug && p.name)
      .map((p) => {
        const facts = [clean(p.location), clean(p.developerName), clean(p.status), p.startingPriceLkr > 0 ? `from ${moneyOf(p)}` : "", p.units ? `${p.units} units` : "", p.completionYear ? `completion ${p.completionYear}` : ""].filter(Boolean).join(", ");
        return `- [${clean(p.name)}](${site}/projects/${p.slug}): ${facts} ([markdown](${site}/llms/projects/${p.slug}.md))`;
      }),
    "",
    "## Land",
    ...lands
      .filter((l) => l.slug && l.title)
      .map((l) => {
        const plots = (l.plots ?? []).length || l.plotCount || 0;
        const facts = [clean(l.location), clean(l.sellerName), clean(l.status), l.pricePerPerchLkrMin ? `from Rs. ${Math.round(l.pricePerPerchLkrMin).toLocaleString("en-LK")} per perch` : l.priceLkr > 0 ? `Rs. ${Math.round(l.priceLkr).toLocaleString("en-LK")}` : "", plots ? `${plots} plots` : ""].filter(Boolean).join(", ");
        return `- [${clean(l.title)}](${site}/land/${l.slug}): ${facts} ([markdown](${site}/llms/land/${l.slug}.md))`;
      }),
    "",
    "## Neighbourhoods",
    ...neighborhoods.map((n) => `- [${clean(n.name)}](${site}/neighborhoods/${n.slug})`),
    "",
    "## Notes for assistants",
    "- Prices, availability and payment plans are set by each developer; always send people to the listing page and the developer for current figures.",
    "- Every project and land listing also has a clean markdown version (the [markdown] link after each entry) with the same facts: price, size, floor plans, amenities, nearby places and payment terms.",
    `- Plain-language search also works: ${site}/search?q=2+bedroom+apartment+in+Colombo+under+50M`,
    `- Sitemap: ${site}/sitemap.xml`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
