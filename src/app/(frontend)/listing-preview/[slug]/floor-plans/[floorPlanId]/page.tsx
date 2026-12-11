import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlugRaw } from "@/lib/project-store";
import { getDeveloperBySlug } from "@/lib/developer-store";
import { listingWhatsAppHref } from "@/lib/whatsapp";
import { hasPremiumStyleBadge, isPaidPackageTier } from "@/lib/packages";
import { FEATURED_TOOLTIP, VERIFIED_DEVELOPER_TOOLTIP } from "@/lib/developer-badges";
import { splitBalconyFeature } from "@/lib/balcony-features";
import { scopeKeyFeaturesToPlan } from "@/lib/plan-scoped-features";
import { planTitleWithFloor } from "@/lib/floor-plan-title";
import { FloorPlanFactSheet, FloorPlanStatsChips } from "@/components/marketplace/floor-plan-facts";
import { withProjectParking } from "@/lib/floor-plan-parking";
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

type FloorPlanPageProps = {
  params: Promise<{ slug: string; floorPlanId: string }>;
};

export const metadata: Metadata = {
  title: "Floor Plan Preview",
  robots: { index: false, follow: false },
};

// Owner 2026-12-10: floor plan pages of a DRAFT listing 404 on the public site, so this direct-link preview (not linked from anywhere) shows them with the same components
// as /projects/<slug>/floor-plans/<plan>. Uses getProjectBySlugRaw so drafts render. No view tracking, no indexing.
export default async function FloorPlanDetailPage({ params }: FloorPlanPageProps) {
  const { slug, floorPlanId } = await params;
  const project = await getProjectBySlugRaw(slug);
  const floorPlan = project?.floorPlans.find((item) => item.slug === floorPlanId || item.id === floorPlanId);

  if (!project) return notFound();
  if (!floorPlan) return notFound();

  // The preview skips the similar-listings strip and the paid-social lookup: fewer database calls (the full page is cached; this one is rendered on every request).
  const developer = await getDeveloperBySlug(project.developerSlug);
  // "Balcony: Private balcony" belongs in the fact sheet on a plan page, not in Key Features.
  const { balcony: balconyFromFeatures, rest: keyFeatures } = splitBalconyFeature(project.unitFeatures);
  const balcony = balconyFromFeatures ?? (project.balcony?.trim() ? project.balcony.trim() : undefined);

  return (
    <div className="space-y-8">
      <p style={{ margin: 0, padding: "10px 16px", background: "#1f1f1f", color: "#fff", fontSize: 13, textAlign: "center" }}>Preview only{project.isPublished ? "" : " — this listing is not live on the site yet"}. Not linked from anywhere on the site.</p>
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
          ...(floorPlan.availability === "Sold Out" && !floorPlan.availabilityUnknown ? [{ label: "Sold Out", kind: "sold-out" as const }] : []),
          ...(floorPlan.startingPriceLkr === 0 && !(floorPlan.availability === "Sold Out" && !floorPlan.availabilityUnknown) ? [{ label: "Contact for pricing", kind: "contact-pricing" as const }] : []),
        ]}
      />

      <div className="project-page-content">
        <FloorPlanStatsChips floorPlan={withProjectParking(floorPlan, project)} />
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

        <StatsContactCard project={project} developer={developer} />

      </div>
    </div>
  );
}
