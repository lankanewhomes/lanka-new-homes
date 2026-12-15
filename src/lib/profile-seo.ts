// Shared SEO builder for the three company profile pages: /developers/*, /construction-companies/*, /architects/*.
// Owner request 2026-12-15 (site audit): the profiles had ~140 words, no H2s, generic titles, 700-character meta descriptions copied from
// the company's own site, and only Organization JSON-LD. Everything here is built from what is stored on the profile and on the linked
// listings, in our own words; nothing is invented (no numbers beyond the counts on the site, no phone shown on the page).
import type { CompanyProfile, ConstructionCompany, Developer, OfficeHoursEntry, Project } from "@/types";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, toAbsoluteUrl } from "@/lib/seo";

export type ProfileKind = "developer" | "construction-company" | "architect";
export type ProfileLike = (Developer | ConstructionCompany | CompanyProfile) & { services?: string[]; categories?: string[]; domainVerified?: boolean };

type KindConfig = {
  base: string;
  directoryLabel: string;
  noun: string;
  plural: string;
  schemaType: "LocalBusiness" | "GeneralContractor" | "ProfessionalService";
};

export const PROFILE_KINDS: Record<ProfileKind, KindConfig> = {
  developer: { base: "/developers", directoryLabel: "Developers", noun: "developer", plural: "developers", schemaType: "LocalBusiness" },
  "construction-company": { base: "/construction-companies", directoryLabel: "Construction Companies", noun: "construction company", plural: "construction companies", schemaType: "GeneralContractor" },
  architect: { base: "/architects", directoryLabel: "Architects", noun: "architect", plural: "architects", schemaType: "ProfessionalService" },
};

const TITLE_SUFFIX = " | LankaNewHomes"; // added by the root layout title template
const MAX_TITLE = 60; // whole title including the suffix; Google shows about 60 characters
const MAX_DESCRIPTION = 155;

/** "Sanken Constructions (Pvt) Ltd" -> "Sanken Constructions". */
export function trimCompanyName(name: string) {
  return name
    .replace(/\s*\((?:pvt|private)\)\s*(?:ltd|limited)\.?/gi, "")
    .replace(/\s+(?:pvt\.?\s*ltd\.?|\(pvt\)\s*ltd\.?|private limited|limited|ltd\.?|plc)\s*$/gi, "")
    .replace(/[\s,.]+$/g, "")
    .trim() || name;
}

/** The town or area out of a stored location: "No. 295, Madampitiya Road, Colombo 14, Sri Lanka" -> "Colombo 14"; "Colombo, Western Province" -> "Colombo". */
export function shortPlace(location: string | undefined) {
  const parts = (location ?? "").split(",").map((part) => part.trim()).filter(Boolean).filter((part) => !/^sri lanka$/i.test(part) && !/\bprovince$/i.test(part));
  if (!parts.length) return "";
  const named = parts.filter((part) => !/^(no\.?\s*)?\d/i.test(part) && !/\b(road|rd|street|mawatha|lane|place|avenue|drive|crescent|square)\b/i.test(part));
  const pick = named[named.length - 1] ?? parts[parts.length - 1];
  return pick.replace(/^colombo[-\s]*0?(\d+)$/i, "Colombo $1");
}

// Placeholder sites (example.com) on seeded demo profiles must never be linked or put in structured data.
const realWebsite = (url: string | undefined) => (url && /^https?:\/\//i.test(url) && !/^https?:\/\/(www\.)?example\.(com|org|net)/i.test(url) ? url : undefined);

const areaKey = (location: string | undefined) => shortPlace(location).toLowerCase().replace(/\s*\d+$/, "").trim();

function titleFor(kind: ProfileKind, name: string) {
  const trimmed = trimCompanyName(name);
  const tiers = kind === "architect" ? [" Architect – Projects & Contact", " Architect – Projects", " Architect", ""] : [" – Projects, Reviews & Contact", " – Projects & Contact", " – Projects", ""];
  for (const tier of tiers) {
    for (const candidate of trimmed === name ? [name] : [name, trimmed]) {
      const title = `${candidate}${tier}`;
      if (title.length + TITLE_SUFFIX.length <= MAX_TITLE) return title;
    }
  }
  return trimmed;
}

const first = (values: string[]) => values.find((value) => value.length <= MAX_DESCRIPTION) ?? values[values.length - 1];
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function clipDescription(text: string) {
  if (text.length <= MAX_DESCRIPTION) return text;
  const cut = text.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
}

export type ProfileCounts = { projects: number; lands?: number };

/** Title and meta description for a profile. The title is built from the name; the description is our own sentence with the real project count. */
export function profileMeta(kind: ProfileKind, profile: ProfileLike, counts: ProfileCounts) {
  const name = profile.name;
  const place = shortPlace(profile.location);
  const total = counts.projects + (counts.lands ?? 0);
  const listings = total === 1 ? "1 listing" : `${total} listings`;
  const projectWord = counts.projects === 1 ? "1 project" : `${counts.projects} projects`;
  const services = (profile.services ?? []).slice(0, 2).map(lower);
  const title = titleFor(kind, name);
  const trimmed = trimCompanyName(name);
  const cta = "See projects, reviews and contact details.";
  let candidates: string[];
  if (kind === "developer") {
    candidates = total
      ? [`${name} is a property developer${place ? ` in ${place}` : ""} with ${listings} on LankaNewHomes. See prices, floor plans, reviews and how to contact them.`, `${trimmed}: property developer${place ? ` in ${place}` : ""} with ${listings} on LankaNewHomes. ${cta}`, `${trimmed}, developer with ${listings} on LankaNewHomes. ${cta}`]
      : [`${name} is a property developer${place ? ` in ${place}` : ""}. See their profile, reviews and how to contact them on LankaNewHomes.`, `${trimmed}, property developer in Sri Lanka. ${cta}`];
  } else if (kind === "construction-company") {
    const offers = services.length ? ` offering ${services.join(" and ")}` : "";
    candidates = [
      `${name} is a construction company${place ? ` in ${place}` : ""}${offers}${counts.projects ? `, with ${projectWord} on LankaNewHomes` : ""}. See its profile and how to contact it.`,
      `${trimmed}: construction company${place ? ` in ${place}` : ""}${counts.projects ? `, ${projectWord} on LankaNewHomes` : ""}. ${cta}`,
      `${trimmed}, construction company in Sri Lanka. ${cta}`,
    ];
  } else {
    candidates = counts.projects
      ? [`${name} is an architect credited on ${projectWord} on LankaNewHomes${place ? `, based in ${place}` : ""}. See the projects, photos and how to enquire.`, `${trimmed}, architect of ${projectWord} on LankaNewHomes. See the projects, photos and how to enquire.`, `${trimmed}, architect. ${cta}`]
      : [`${name} is an architect${place ? ` based in ${place}` : ""}. See their profile and the new homes and land for sale across Sri Lanka on LankaNewHomes.`, `${trimmed}, architect. See their profile on LankaNewHomes.`];
  }
  return { title, description: clipDescription(first(candidates)) };
}

const joinNames = (names: string[]) => (names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const placeOf = (project: Project) => [project.city, project.district].filter((part, index, all) => part && all.indexOf(part) === index).join(", ");
const listingLine = (project: Project) => `${project.name}${placeOf(project) ? ` (${placeOf(project)})` : ""}`;

function hoursLine(hours: OfficeHoursEntry[] | undefined) {
  const open = (hours ?? []).filter((entry) => entry.open);
  if (!open.length) return "";
  const times = new Set(open.map((entry) => `${entry.from ?? ""}-${entry.to ?? ""}`));
  const days = open.length === 1 ? open[0].day : `${open[0].day} to ${open[open.length - 1].day}`;
  if (times.size === 1) {
    const [from, to] = [...times][0].split("-");
    return from && to ? `${days}, ${from} to ${to}` : days;
  }
  return days;
}

const CATEGORY_SERVICE: Record<string, string> = { "swimming-pools": "Swimming pool construction", consulting: "Construction consulting and project management" };

export type SimilarEntry = { slug: string; name: string; location?: string };

export type ProfileSeo = {
  title: string;
  description: string;
  about: string[];
  services: string[];
  servicesHeading: string;
  contactLines: string[];
  website?: string;
  faqs: { question: string; answer: string }[];
  similar: SimilarEntry[];
  similarHeading: string;
  jsonLd: object[];
};

/** Everything the shared sections need, from the profile, its linked listings and the other profiles of the same kind. */
export function buildProfileSeo(kind: ProfileKind, profile: ProfileLike, projects: Project[], others: (ProfileLike & { hiddenFromSite?: boolean })[]): ProfileSeo {
  const config = PROFILE_KINDS[kind];
  const name = profile.name;
  const homes = projects.filter((project) => !project.isLand);
  const lands = projects.filter((project) => project.isLand);
  const total = projects.length;
  const place = shortPlace(profile.location);
  const url = toAbsoluteUrl(`${config.base}/${profile.slug}`);
  const meta = profileMeta(kind, profile, { projects: homes.length, lands: lands.length });
  const description = profile.description?.replace(/\s+/g, " ").trim() ?? "";
  const areas = [...new Set(projects.map((project) => project.city).filter(Boolean))] as string[];

  // About: who they are (facts on the profile), what they have on the site, how enquiries work.
  const role = kind === "developer" ? "a property developer" : kind === "construction-company" ? "a construction company" : "an architect";
  const years = profile.establishedYear ? `, established in ${profile.establishedYear}` : "";
  const yrs = profile.yearsInBusiness ? `${profile.establishedYear ? " and" : ","} in business for ${profile.yearsInBusiness} years` : "";
  const about: string[] = [`${name} is ${role}${place ? ` based in ${place}` : ""}${years}${yrs}.${total ? ` ${kind === "architect" ? "It is credited as the architect of" : kind === "construction-company" ? "It is named as a builder on" : "It has"} ${total === 1 ? "one listing" : `${total} listings`} on LankaNewHomes${areas.length ? `, in ${joinNames(areas.slice(0, 6))}` : ""}.` : ` No listings from ${name} are on LankaNewHomes yet, so the projects below will appear as they are added.`}`];
  if (description) about.push(description);
  if (homes.length) about.push(`${kind === "architect" ? "Projects" : "Homes and apartments"}: ${joinNames(homes.slice(0, 8).map(listingLine))}. Open a project to see its photos, floor plans, amenities, status and starting price.`);
  if (lands.length) about.push(`Land and plots: ${joinNames(lands.slice(0, 8).map(listingLine))}.`);
  about.push(`To ask about prices, availability or a site visit, use Request info or WhatsApp on this page or the enquiry form on any listing. Your message goes straight to ${name}, with no agent in between, and listing on LankaNewHomes is free.`);

  // Services: what the company says it offers (construction), or what its listings show.
  const types = [...new Set(homes.map((project) => project.type).filter(Boolean))] as string[];
  const stored = [...(profile.services ?? []), ...(profile.categories ?? []).map((category) => CATEGORY_SERVICE[category]).filter(Boolean)];
  const services = [...new Set(stored)];
  if (kind === "developer") {
    if (types.length) services.push(...types.map((type) => `New ${type.toLowerCase()} for sale`));
    if (lands.length) services.push("Land and plots for sale");
  } else if (kind === "architect") {
    if (types.length) services.push(...types.map((type) => `Architecture for ${type.toLowerCase()} projects`));
  }
  const servicesHeading = "Services";

  // Location & contact: only what is stored; the phone number and email are not printed (enquiries go through the page buttons).
  const contactLines: string[] = [];
  if (profile.location) contactLines.push(`Location: ${profile.location}`);
  const hours = hoursLine(profile.officeHours);
  if (hours) contactLines.push(`Office hours: ${hours}`);
  contactLines.push(`To reach ${name}, use Request info or WhatsApp on this page. The message goes straight to the ${config.noun}.`);

  // FAQs: answers come from the same facts, so they never go stale or contradict the page.
  const faqs: { question: string; answer: string }[] = [];
  if (profile.location) faqs.push({ question: `Where is ${name} based?`, answer: `${name} is based at ${profile.location}.` });
  faqs.push({
    question: `How many projects does ${name} have on LankaNewHomes?`,
    answer: total ? `${name} has ${total === 1 ? "1 listing" : `${total} listings`} on LankaNewHomes: ${joinNames(projects.slice(0, 5).map((project) => project.name))}${total > 5 ? " and more" : ""}.` : `${name} has no listings on LankaNewHomes yet. New listings appear on this page as soon as they are added.`,
  });
  if (kind === "construction-company") {
    faqs.push({ question: `What does ${name} build?`, answer: services.length ? `${name} lists these services: ${joinNames(services.slice(0, 6).map(lower))}.` : `${name} is listed as a construction company. Ask it for its services, a written quotation and examples of finished work.` });
    faqs.push({ question: "How do I choose a building contractor in Sri Lanka?", answer: "Ask for a written quotation, a clear timeline and examples of finished work, and check the contractor's registration and grade with the Construction Industry Development Authority (CIDA) before you sign. See the full list of construction companies on LankaNewHomes to compare." });
  } else if (kind === "architect") {
    faqs.push({ question: `Which projects has ${name} designed?`, answer: homes.length ? `${name} is credited as the architect of ${joinNames(homes.slice(0, 6).map(listingLine))}.` : `No project on LankaNewHomes lists ${name} as its main architect yet.` });
  } else {
    faqs.push({ question: `What does ${name} sell?`, answer: homes.length || lands.length ? `${name} has ${[types.length ? joinNames(types.map((type) => type.toLowerCase())) : "", lands.length ? "land plots" : ""].filter(Boolean).join(" and ")} listed on LankaNewHomes, each with photos, pricing from the developer and a location map.` : `${name} has no listings on LankaNewHomes yet.` });
    if (profile.domainVerified) faqs.push({ question: `Is ${name} a verified developer?`, answer: `Yes. ${name} confirmed an email address on its own company website domain, which earns the Verified Developer badge on LankaNewHomes. It does not depend on payment.` });
  }
  if (profile.yearsInBusiness || profile.establishedYear) faqs.push({ question: `How long has ${name} been in business?`, answer: profile.establishedYear ? `${name} was established in ${profile.establishedYear}${profile.yearsInBusiness ? ` and has been in business for ${profile.yearsInBusiness} years` : ""}.` : `${name} has been in business for ${profile.yearsInBusiness} years.` });
  faqs.push({ question: `How can I contact ${name}?`, answer: `Use Request info or WhatsApp on this page, or the enquiry form on any of its listings. Your message goes straight to ${name}, with no agent in between.` });

  // Similar profiles: same area first, then the rest, never itself or a hidden profile.
  const key = areaKey(profile.location);
  const pool = others.filter((other) => other.slug !== profile.slug && !other.hiddenFromSite);
  const sameArea = key ? pool.filter((other) => areaKey(other.location) === key) : [];
  const similar = [...sameArea, ...pool.filter((other) => !sameArea.includes(other))].slice(0, 4).map((other) => ({ slug: other.slug, name: other.name, location: shortPlace(other.location) || undefined }));
  const similarHeading = `Similar ${config.plural} in ${sameArea.length >= 2 && place ? shortPlace(profile.location).replace(/\s+\d+$/, "") : "Sri Lanka"}`;

  const sameAs = [realWebsite(profile.website), ...Object.values(profile.socialLinks ?? {})].filter((link): link is string => typeof link === "string" && /^https?:\/\//.test(link));
  const hasStreet = /\d/.test(profile.location ?? "");
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": config.schemaType,
    "@id": `${url}#business`,
    name,
    description: meta.description,
    url,
    ...(profile.logo ? { logo: profile.logo, image: profile.logo } : {}),
    ...(profile.phone ? { telephone: profile.phone } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    ...(profile.location ? { address: { "@type": "PostalAddress", ...(hasStreet ? { streetAddress: profile.location } : { addressLocality: profile.location }), addressCountry: "LK" } } : {}),
    areaServed: { "@type": "Country", name: "Sri Lanka" },
    ...(profile.establishedYear ? { foundingDate: String(profile.establishedYear) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  const breadcrumb = buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: config.directoryLabel, href: config.base }, { label: name }]);
  const faqLd = buildFaqJsonLd(faqs);

  return { title: meta.title, description: meta.description, about, services, servicesHeading, contactLines, website: realWebsite(profile.website), faqs, similar, similarHeading, jsonLd: [localBusiness, breadcrumb, faqLd] };
}
