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
import { hidesContactPricing } from "@/lib/status-badge";
import { shownMarketingBadges } from "@/lib/marketing-badges";
import { scopedValuesToYes } from "@/lib/plan-scoped-features";
import type { Developer, Project } from "@/types";

// Renders with the exact same components as the real /projects/[slug] page,
// so what a developer previews here is what buyers will see once
// isPublished is turned on — just wrapped in a banner and reachable only via
// this direct link (see src/app/(frontend)/listing-preview/[slug]/page.tsx).
export function ListingPreviewPage({
  project,
  developer,
  neighborhoodPageExists,
}: {
  project: Project;
  developer?: Developer;
  neighborhoodPageExists: boolean;
}) {
  return (
    <div>
      <p
        style={{
          margin: 0,
          padding: "10px 16px",
          background: "#1f1f1f",
          color: "#fff",
          fontSize: 13,
          textAlign: "center",
        }}
      >
        Preview only{project.isPublished ? "" : " — this listing is not live on the site yet"}. Not linked from anywhere on the site.
      </p>

      <div className="space-y-8">
        <ProjectHero
          project={project}
          backHref="/projects"
          backLabel="New Projects"
          roadMapImages={project.roadMapImages ?? []}
          blockPlanImages={project.blockPlanImages ?? []}
          // The same badge row as the live page (owner 2026-12-10: "add a badge waterfront" must be visible when reviewing a draft).
          extraBadges={[
            ...(project.startingPriceLkr === 0 && !hidesContactPricing(project) ? [{ label: "Contact for pricing", kind: "contact-pricing" as const }] : []),
            ...(project.availabilityBadge === "Now Selling" && project.status !== "Now Selling" ? [{ label: "Now Selling", kind: "availability" as const }] : []),
          ...(project.availabilityBadge === "Sold Out" && project.status !== "Sold Out" ? [{ label: "Sold Out", kind: "sold-out" as const }] : []),
            ...(project.locationBadges ?? []).map((label) => ({ label, kind: "location" as const })),
            ...shownMarketingBadges(project.marketingBadges).map((label) => ({ label, kind: "marketing" as const })),
          ]}
        />

        <div className="project-page-content">
          <ProjectStatsChips project={project} />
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
            neighborhoodPageExists={neighborhoodPageExists}
          />

          <StatsContactCard project={project} developer={developer} />
        </div>
      </div>
    </div>
  );
}
