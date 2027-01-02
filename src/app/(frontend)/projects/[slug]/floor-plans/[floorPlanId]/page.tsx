import type { Metadata } from "next";
import { isPlanSoldOut } from "@/lib/status-badge";
import { withPaidSocialLinks } from "@/lib/featured/store";
import { notFound, permanentRedirect } from "next/navigation";
import { projects } from "@/data/projects";
import { getAllProjects, getProjectBySlug } from "@/lib/project-store";
import { getDeveloperBySlug } from "@/lib/developer-store";
import { listingWhatsAppHref } from "@/lib/whatsapp";
import { hasPremiumStyleBadge, isPaidPackageTier } from "@/lib/packages";
import { FEATURED_TOOLTIP, VERIFIED_DEVELOPER_TOOLTIP } from "@/lib/developer-badges";
import { pickSimilarListings } from "@/lib/similar-listings";
import { splitBalconyFeature } from "@/lib/balcony-features";
import { scopeKeyFeaturesToPlan } from "@/lib/plan-scoped-features";
import { planTitleWithFloor } from "@/lib/floor-plan-title";
import { FloorPlanViewTracker } from "@/components/marketplace/view-tracker";
import { SimilarListingsSection } from "@/components/marketplace/similar-listings";
import { FloorPlanFactSheet, FloorPlanStatsChips } from "@/components/marketplace/floor-plan-facts";
import { withProjectParking } from "@/lib/floor-plan-parking";
import statsRow from "@/components/marketplace/stats-row.module.css";
import {
  AmenitiesShowcaseSection,
  KeyFeaturesSection,
  OwnershipServicesSection,
  PlansAndHomesSection,
  PricingInformationLayout,
  ProjectDescriptionSection,
  ProjectHero,
  StatsContactCard,
} from "@/components/marketplace/components";
import { withSocial } from "@/lib/seo";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type FloorPlanPageProps = {
  params: Promise<{ slug: string; floorPlanId: string }>;
};

export function generateStaticParams() {
  return projects.flatMap((project) => project.floorPlans.map((floorPlan) => ({
    slug: project.slug,
    floorPlanId: floorPlan.id,
  })));
}

export async function generateMetadata({ params }: FloorPlanPageProps): Promise<Metadata> {
  const { slug, floorPlanId } = await params;
  const project = await getProjectBySlug(slug);
  const floorPlan = project?.floorPlans.find((item) => item.slug === floorPlanId || item.id === floorPlanId);

  if (!project || !floorPlan) {
    return { title: "Floor Plan Not Found", robots: { index: false, follow: false } };
  }

  // A developer doesn't always publish every figure (e.g. no bathroom count or
  // no drawing yet) — leave the missing piece out instead of printing "0".
  const planFacts = [
    floorPlan.bedrooms > 0 ? `${floorPlan.bedrooms} bedrooms` : "",
    floorPlan.bathrooms > 0 ? `${floorPlan.bathrooms} bathrooms` : "",
    floorPlan.floorAreaSqFt > 0 ? `${floorPlan.floorAreaSqFt} sq.ft` : "",
  ].filter(Boolean);
  const planFactsText =
    planFacts.length > 2 ? `${planFacts.slice(0, -1).join(", ")}, and ${planFacts[planFacts.length - 1]}` : planFacts.join(" and ");

  return withSocial({
    title: `${floorPlan.planName} Floor Plan - ${project.name}`,
    description: `${floorPlan.planName} floor plan at ${project.name}${planFactsText ? `: ${planFactsText}` : ""}.`,
    alternates: { canonical: `/projects/${project.slug}/floor-plans/${floorPlan.slug ?? floorPlan.id}` },
    openGraph: {
      title: `${floorPlan.planName} Floor Plan - ${project.name}`,
      description: `Explore the ${floorPlan.planName} floor plan at ${project.name}.`,
      url: `/projects/${project.slug}/floor-plans/${floorPlan.slug ?? floorPlan.id}`,
      images: floorPlan.image ? [{ url: floorPlan.image, alt: floorPlan.planName }] : undefined,
    },
  }, { image: floorPlan.image && !/\.svg(\?.*)?$/i.test(floorPlan.image) ? floorPlan.image : project.heroImage, imageAlt: `${floorPlan.planName} at ${project.name}` });
}

export default async function FloorPlanDetailPage({ params }: FloorPlanPageProps) {
  const { slug, floorPlanId } = await params;
  const project = await getProjectBySlug(slug);
  const floorPlan = project?.floorPlans.find((item) => item.slug === floorPlanId || item.id === floorPlanId);

  if (!project) return notFound();
  // A plan that was renamed or removed (Search Console 404s, owner 2026-12-01 "fix it"): send the visitor to the floor plans of the
  // project, or to the project itself when it has none left, instead of a dead page.
  if (!floorPlan) permanentRedirect(project.floorPlans.length > 0 ? `/projects/${project.slug}/floor-plans` : `/projects/${project.slug}`);

  const [developer, allProjects] = await Promise.all([getDeveloperBySlug(project.developerSlug), getAllProjects()]);
  const similarListings = pickSimilarListings(project, allProjects, 4);
  // "Balcony: Private balcony" belongs in the fact sheet on a plan page, not in Key Features.
  const { balcony: balconyFromFeatures, rest: keyFeatures } = splitBalconyFeature(project.unitFeatures);
  const balcony = balconyFromFeatures ?? (project.balcony?.trim() ? project.balcony.trim() : undefined);

  const contactCard = await withPaidSocialLinks(project, developer); // social icons only for paying developers (owner, 2026-12-09)
  return (
    <div className="space-y-8">
      <FloorPlanViewTracker projectSlug={project.slug} floorPlanId={floorPlan.id} floorPlanName={floorPlan.planName} developerSlug={project.developerSlug} />
      <ProjectHero
        project={project}
        titleOverride={planTitleWithFloor(floorPlan.planName, floorPlan.floorRange)}
        heroImageOverride={floorPlan.image}
        floorPlan={floorPlan}
        showAmenitiesAndNeighborhoodNav={false}
        backHref={`/projects/${project.slug}`}
        backLabel={project.name}
        plansHomesNavLabel="Other floor plans"
        whatsappHref={listingWhatsAppHref(project.socialLinks?.whatsapp ?? developer?.socialLinks?.whatsapp, project.name, floorPlan.planName)}
        extraBadges={[
          ...(developer?.respondsWithinHour ? [{ label: "Responds within 24 hours", kind: "responder" as const }] : []),
          ...(developer?.domainVerified ? [{ label: "✓ Verified Developer", kind: "verified" as const, title: VERIFIED_DEVELOPER_TOOLTIP }] : []),
          // Paid pill: only when the hero isn't already showing its own Featured/Premium pill for this project.
          ...(isPaidPackageTier(project.package) && !project.isFeatured && !hasPremiumStyleBadge(project.package) ? [{ label: "★ Featured", kind: "featured" as const, title: FEATURED_TOOLTIP }] : []),
          ...(floorPlan.planType === "ADD ON" ? [{ label: "ADD ON", kind: "availability" as const }] : []),
          ...(isPlanSoldOut(floorPlan) ? [{ label: "Sold Out", kind: "sold-out" as const }] : []),
          ...(floorPlan.startingPriceLkr === 0 && !isPlanSoldOut(floorPlan) ? [{ label: "Contact for pricing", kind: "contact-pricing" as const }] : []),
        ]}
      />

      <div className="project-page-content">
        {/* Facts row, same look as the project page (owner 2027-01-02). */}
        <div className={statsRow.row}>
          <FloorPlanStatsChips floorPlan={withProjectParking(floorPlan, project)} project={project} factsRow />
        </div>
        <ProjectDescriptionSection project={project} floorPlan={floorPlan} />

        <FloorPlanFactSheet
          floorPlan={withProjectParking(floorPlan, project)}
          balcony={balcony}
          building={{ visitorParking: project.visitorParking, evCharging: project.amenities.some((amenity) => amenity.name === "EV Charging"), carparkLevels: project.carparkLevels, display: project }}
        />

        <section id="pricing" className="space-y-3">
          <PricingInformationLayout project={project} floorPlan={floorPlan} />
        </section>

        {/* No per-plan "This floor plan" group here (owner, 2026-09-21) — its facts (beds, baths,
            parking, ensuite baths, maid's room…) already sit in the chips and fact sheet above;
            repeating them as an accordion group just duplicated that. Project-level groups only. */}
        <KeyFeaturesSection unitFeatures={scopeKeyFeaturesToPlan(keyFeatures, floorPlan.planName)} />
        <OwnershipServicesSection ownershipServices={project.ownershipServices} />

        <AmenitiesShowcaseSection amenities={project.amenities} gallery={project.gallery} heroImage={project.heroImage} />

        <PlansAndHomesSection project={project} title="Other floor plans" excludeFloorPlanId={floorPlan.id} />

        <StatsContactCard project={contactCard.project} developer={contactCard.developer} />

        <SimilarListingsSection listings={similarListings} />
      </div>
    </div>
  );
}
