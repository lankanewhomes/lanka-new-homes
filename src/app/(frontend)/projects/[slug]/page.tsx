import type { Metadata } from "next";
import { hidesContactPricing } from "@/lib/status-badge";
import { scopedValuesToYes } from "@/lib/plan-scoped-features";
import { withPaidSocialLinks } from "@/lib/featured/store";
import { shownMarketingBadges } from "@/lib/marketing-badges";
import { datePostedField, placeFields, sellerField } from "@/lib/listing-jsonld";
import { notFound, permanentRedirect } from "next/navigation";
import { getLandBySlug } from "@/lib/land-store";
import { findCutOffTarget } from "@/lib/cut-off-link";
import { projects } from "@/data/projects";
import { getAllProjects, getProjectBySlug } from "@/lib/project-store";
import { getNeighborhoodBySlug } from "@/lib/neighborhood-store";
import { getDeveloperBySlug } from "@/lib/developer-store";
import { listingWhatsAppHref } from "@/lib/whatsapp";
import { hasPremiumStyleBadge, isPaidPackageTier } from "@/lib/packages";
import { FEATURED_TOOLTIP, VERIFIED_DEVELOPER_TOOLTIP } from "@/lib/developer-badges";
import { pickSimilarListings } from "@/lib/similar-listings";
import { SimilarListingsSection } from "@/components/marketplace/similar-listings";
import { SeoLinkButtons } from "@/components/marketplace/seo-about-block";
import { relatedCategoryLinks } from "@/lib/listing-categories";
import { FeaturedSlot } from "@/components/featured/featured-slot";
import { getFeaturedData } from "@/lib/featured/store";
import { activeItems, selectFeatured } from "@/lib/featured/engine";
import { ListingDisclaimer } from "@/components/marketplace/listing-disclaimer";
import statsRow from "@/components/marketplace/stats-row.module.css";
import {
  AmenitiesShowcaseSection,
  CommercialAreasSection,
  KeyFeaturesSection,
  OwnershipServicesSection,
  NeighborhoodSection,
  PlansAndHomesSection,
  PricingInformationLayout,
  ProjectDescriptionSection,
  ProjectHero,
  ProjectNarrativeDetails,
  ProjectStatsChips,
  StatsContactCard,
} from "@/components/marketplace/components";
import { ProjectViewTracker } from "@/components/marketplace/view-tracker";
import { buildBreadcrumbJsonLd, clipDescription, jsonLdScriptProps, toAbsoluteUrl, withSocial } from "@/lib/seo";
import { compactLkr } from "@/lib/format";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

const DEVELOPER_TITLE_SUFFIX: Record<string, string> = { "home-lands-skyline": "Home Lands Skyline" };

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  const homeLabel = /villa/i.test(project.type) ? "Villas" : /house|housing|home/i.test(project.type) ? "Homes" : "Apartments";
  const fullTitle = `${project.name} - New ${homeLabel} in ${project.location}`;
  // The root layout appends " | LankaNewHomes"; keep the whole title within ~60 characters.
  const titleBudget = 60 - " | LankaNewHomes".length;
  const shortTitle = `${project.name} - New ${homeLabel}`;
  // The share card (Facebook, WhatsApp, Instagram links) gets a short title too: the name once, plus just the area, and no
  // area when the name already has it ("The Kingdom Residencies, Sigiriya - New Apartments"). The street address stays out
  // (owner, 2026-10-23: the old card title was "too long and repeating").
  const area = project.city?.trim();
  const socialTitle = !area || project.name.toLowerCase().includes(area.toLowerCase()) ? shortTitle : `${shortTitle} in ${area}`;
  // An SEO title / description typed in the CMS (SEO tab) wins over the generated ones.
  // Home Lands Skyline projects are searched as "<project> by home lands skyline" (Ubersuggest 2026-11-17: Canterbury Golf Resort 8,100
  // searches a month, Ariyana 4,400, Luxe Highway 1,000; owner: "if it brings traffic I don't mind"), so the developer goes in the title
  // even though it runs past the usual length. The share card keeps the short socialTitle above.
  const developerSuffix = DEVELOPER_TITLE_SUFFIX[project.developerSlug];
  const developerTitle = developerSuffix && !project.name.toLowerCase().includes(developerSuffix.toLowerCase()) ? `${project.name} by ${developerSuffix}` : "";
  const title = project.seoTitle?.trim() || developerTitle || (fullTitle.length <= titleBudget ? fullTitle : shortTitle.length <= titleBudget ? shortTitle : `${project.name.slice(0, titleBudget - 1).trimEnd()}…`);
  // Owner request 2026-12-15 (site audit: 142 of 179 project pages had descriptions over 160 characters, up to 506): name, area and the price lead,
  // then the summary, cut to about 155 characters so Google does not cut it before the price.
  const priceFrom = project.startingPriceLkr > 0 ? (project.priceCurrency === "USD" ? (typeof project.priceRange === "string" ? project.priceRange.replace(/^\s*from\s+/i, "") : "") : compactLkr(project.startingPriceLkr)) : "";
  const areaName = project.city?.trim() && !project.name.toLowerCase().includes(project.city.trim().toLowerCase()) ? ` in ${project.city.trim()}` : "";
  const generatedDescription = clipDescription(`${project.name}${areaName}: new ${homeLabel.toLowerCase()}${priceFrom ? ` from ${priceFrom}` : ""}. ${project.summary}`);
  const description = project.seoDescription?.trim() || generatedDescription;
  const canonicalPath = `/projects/${project.slug}`;

  return withSocial({
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      // Clean markdown version of this page for AI assistants (src/lib/listing-markdown.ts).
      types: { "text/markdown": `/llms/projects/${project.slug}.md` },
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: "article",
      images: [
        {
          url: project.heroImage,
          alt: project.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [project.heroImage],
    },
  }, { socialTitle });
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    // A link pasted with the next word glued on ("/projects/canterbury-lexusHow": a Facebook post with the web address and the text on the next
    // line; GA4 showed 10 "Page not found" views on 2026-12-08). Our slugs are all lower case, so cut at the first capital letter and send the visitor
    // to the real page when it exists.
    const upper = slug.search(/[A-Z]/);
    if (upper > 0) {
      const cleaned = slug.slice(0, upper).replace(/-+$/, "");
      if (cleaned && (await getProjectBySlug(cleaned))) permanentRedirect(`/projects/${cleaned}`);
      if (cleaned && (await getLandBySlug(cleaned))) permanentRedirect(`/land/${cleaned}`);
    }
    // A land listing opened under /projects/ (AI assistants guess this address): send the visitor to the real page instead of a 404 (GA4, 2026-12-06).
    if (await getLandBySlug(slug)) permanentRedirect(`/land/${slug}`);
    // A link cut off in the middle ("/projects/prime-", "/projects/rush-court-5-colombo"; Search Console 404 list, 2026-12-30).
    const cutOffTarget = await findCutOffTarget(slug, "/projects");
    if (cutOffTarget) permanentRedirect(cutOffTarget);
    return notFound();
  }

  const [neighborhood, developer, allProjects] = await Promise.all([
    project.neighborhoodSlug ? getNeighborhoodBySlug(project.neighborhoodSlug) : Promise.resolve(undefined),
    getDeveloperBySlug(project.developerSlug),
    getAllProjects(),
  ]);
  const similarListings = pickSimilarListings(project, allProjects, 4);
  // Nearby must not repeat what the Similar block above it already shows.
  const featuredData = await getFeaturedData();
  const nearbyExclude = selectFeatured(featuredData.state, featuredData.projects, "project-similar", { location: project.district || project.city, type: project.type, projectSlug: project.slug, developerSlug: project.developerSlug, limit: 3 }).map((item) => item.project.slug);

  // Google's Product rich result needs a real offer (offers/review/aggregateRating): a listing with no published
  // price is a plain RealEstateListing instead of a Product with a price of 0.
  const hasPrice = project.startingPriceLkr > 0;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": hasPrice ? "Product" : "RealEstateListing",
    name: project.name,
    description: project.summary,
    image: [project.heroImage, ...project.gallery.map((item) => item.image)],
    ...(hasPrice
      ? {
          brand: {
            "@type": "Brand",
            name: project.developerName,
          },
          offers: {
            "@type": "Offer",
            priceCurrency: project.priceCurrency === "USD" ? "USD" : "LKR",
            price: project.priceCurrency === "USD" ? Math.round(project.startingPriceLkr / (project.lkrPerUsd || 330.716)) : project.startingPriceLkr,
            availability:
              project.status === "Coming Soon"
                ? "https://schema.org/PreOrder"
                : "https://schema.org/InStock",
            url: toAbsoluteUrl(`/projects/${project.slug}`),
          },
          additionalProperty: [
            { "@type": "PropertyValue", name: "Bedrooms", value: project.bedrooms },
            { "@type": "PropertyValue", name: "Bathrooms", value: project.bathrooms },
            { "@type": "PropertyValue", name: "Floor Area", value: project.floorAreaRange },
            { "@type": "PropertyValue", name: "Status", value: project.status },
          ],
        }
      : { provider: { "@type": "Organization", name: project.developerName } }),
    ...placeFields(project),
    ...datePostedField(project.publishedAt, project.createdAt),
    ...sellerField(project.developerName, project.developerSlug ? toAbsoluteUrl(`/developers/${project.developerSlug}`) : null),
    url: toAbsoluteUrl(`/projects/${project.slug}`),
    // Amenities are shown on the page (Amenities section), so they are safe to expose to AI assistants and Google as structured facts.
    ...(project.amenities?.length ? { amenityFeature: project.amenities.map((amenity) => ({ "@type": "LocationFeatureSpecification", name: amenity.name, value: true })) } : {}),
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { label: "Home", href: "/" },
    { label: "New Projects", href: "/projects" },
    { label: project.name },
  ]);

  const contactCard = await withPaidSocialLinks(project, developer); // social icons only for paying developers (owner, 2026-12-09)
  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script {...jsonLdScriptProps(breadcrumbJsonLd)} />
      <ProjectViewTracker projectSlug={project.slug} projectName={project.name} developerSlug={project.developerSlug} startingPriceLkr={project.startingPriceLkr} />
      <ProjectHero
        project={project}
        paidFeatured={activeItems(featuredData.state, featuredData.projects, new Date()).some((item) => item.project.slug === project.slug)}
        backHref="/projects"
        backLabel="New Projects"
        whatsappHref={listingWhatsAppHref(project.socialLinks?.whatsapp ?? developer?.socialLinks?.whatsapp, project.name)}
        roadMapImages={project.roadMapImages ?? []}
        blockPlanImages={project.blockPlanImages ?? []}
        extraBadges={[
          ...(developer?.respondsWithinHour ? [{ label: "Responds within 24 hours", kind: "responder" as const }] : []),
          ...(developer?.domainVerified ? [{ label: "✓ Verified Developer", kind: "verified" as const, title: VERIFIED_DEVELOPER_TOOLTIP }] : []),
          // Paid pill: only when the hero isn't already showing its own Featured/Premium pill for this project.
          ...(isPaidPackageTier(project.package) && !project.isFeatured && !hasPremiumStyleBadge(project.package) ? [{ label: "★ Featured", kind: "featured" as const, title: FEATURED_TOOLTIP }] : []),
          ...(project.startingPriceLkr === 0 && !hidesContactPricing(project) ? [{ label: "Contact for pricing", kind: "contact-pricing" as const }] : []),
          // availabilityBadge/marketingBadges (Limited Units, Popular, BOI
          // Approved Project, etc.) are deliberately NOT rendered here
          // (2026-09-18) — kept as editable /cms fields for internal
          // record-keeping, but the front-end no longer shows them.
          // "Now Selling" is the one availability badge shown (owner, 2026-10-11, for the Crystal Property Group projects): the status pill
          // says Under Construction and this pill says the units are on sale. The other availability badges stay hidden.
          // "ADD ON" too (owner, 2026-10-12): the Maison Ceylon Bungalow Ithiri is sold as an add-on to a villa, not on its own.
          // Shown on the listing itself and on every villa that offers an ADD ON floor plan.
          ...(project.availabilityBadge === "Now Selling" && project.status !== "Now Selling" ? [{ label: "Now Selling", kind: "availability" as const }] : []),
          ...(project.availabilityBadge === "Sold Out" && project.status !== "Sold Out" ? [{ label: "Sold Out", kind: "sold-out" as const }] : []),
          ...(project.availabilityBadge === "ADD ON" || project.floorPlans.some((plan) => plan.planType === "ADD ON") ? [{ label: "ADD ON", kind: "availability" as const }] : []),
          ...(project.locationBadges ?? []).map((label) => ({ label, kind: "location" as const })),
          // The marketing badges shown on the page (every other one stays hidden): see src/lib/marketing-badges.ts.
          ...shownMarketingBadges(project.marketingBadges).map((label) => ({ label, kind: "marketing" as const })),
        ]}
      />

      <div className="project-page-content">
        {/* Facts row (owner 2027-01-02): price and up to eight facts, one line on computers. */}
        <div className={statsRow.row}>
          <ProjectStatsChips project={project} factsRow />
        </div>
        <ProjectDescriptionSection project={project} developer={developer} />

        <ProjectNarrativeDetails project={project} />


        <section id="pricing" className="space-y-3">
          <PricingInformationLayout project={project} />
        </section>

        <KeyFeaturesSection unitFeatures={scopedValuesToYes(project.unitFeatures)} />
        <OwnershipServicesSection ownershipServices={project.ownershipServices} showWhenEmpty />

        <AmenitiesShowcaseSection amenities={project.amenities} gallery={project.gallery} heroImage={project.heroImage} />

        <CommercialAreasSection commercialAreas={project.commercialAreas ?? []} />

        <PlansAndHomesSection project={project} />

        <NeighborhoodSection
          nearby={project.nearby}
          neighborhoodName={project.neighborhood}
          neighborhoodSlug={project.neighborhoodSlug}
          neighborhoodPageExists={Boolean(neighborhood)}
          neighborhood={neighborhood ? { name: neighborhood.name, slug: neighborhood.slug, heroImage: neighborhood.heroImage, description: neighborhood.description, highlights: neighborhood.highlights } : undefined}
        />

        <StatsContactCard project={contactCard.project} developer={contactCard.developer} />

        {/* Paid placements: featured projects first in Similar and Nearby. An Elite developer's own pages show no other developer's featured projects. */}
        <FeaturedSlot
          placement="project-similar"
          context={{ location: project.district || project.city, type: project.type, projectSlug: project.slug, developerSlug: project.developerSlug, limit: 3 }}
          fallbackContexts={[{ type: project.type, projectSlug: project.slug, developerSlug: project.developerSlug, limit: 3 }]}
        />
        <FeaturedSlot
          placement="project-nearby"
          context={{ location: project.city || project.location, projectSlug: project.slug, developerSlug: project.developerSlug, limit: 3 }}
          fallbackContexts={[{ location: project.district, projectSlug: project.slug, developerSlug: project.developerSlug, limit: 3 }]}
          exclude={nearbyExclude}
        />
        <SimilarListingsSection listings={similarListings} />
        <SeoLinkButtons links={relatedCategoryLinks(project)} heading={`More like ${project.name}`} />

        <ListingDisclaimer updatedAt={project.updatedAt ?? project.createdAt} />
      </div>
    </div>
  );
}
