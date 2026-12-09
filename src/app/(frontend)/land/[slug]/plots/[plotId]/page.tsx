import type { Metadata } from "next";
import { withPaidSocialLinks } from "@/lib/featured/store";
import { notFound } from "next/navigation";
import { getLandBySlug, getSimilarLandCandidates } from "@/lib/land-store";
import { buildLandDetailRows, landToProjectShape } from "@/lib/land-to-project";
import { getDeveloperBySlug } from "@/lib/developer-store";
import { pickSimilarListings } from "@/lib/similar-listings";
import { SimilarListingsSection } from "@/components/marketplace/similar-listings";
import {
  AmenitiesShowcaseSection,
  KeyFeaturesSection,
  LandDetailsTable,
  PlansAndHomesSection,
  PricingInformationLayout,
  ProjectDescriptionSection,
  ProjectHero,
  ProjectStatsChips,
  StatsContactCard,
} from "@/components/marketplace/components";
import { withSocial } from "@/lib/seo";
import { FloorPlanViewTracker } from "@/components/marketplace/view-tracker";

// Regenerate at most once a minute so admin edits (e.g. status changes)
// show up without waiting for the next deploy.
export const revalidate = 60;

type PlotPageProps = {
  params: Promise<{ slug: string; plotId: string }>;
};

// Plot pages are built on first visit (then cached for `revalidate` seconds), not at build time. Pre-building one page per
// plot meant hundreds of builds each re-reading the whole lands table, which timed the database out (2026-10-07).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PlotPageProps): Promise<Metadata> {
  const { slug, plotId } = await params;
  const land = await getLandBySlug(slug);
  const project = land ? landToProjectShape(land) : undefined;
  const plot = project?.floorPlans.find((item) => item.slug === plotId || item.id === plotId);

  if (!land || !plot) {
    return { title: "Plot Not Found", robots: { index: false, follow: false } };
  }

  return withSocial({
    title: `${plot.planName} - ${land.title}`,
    description: `${plot.planName} at ${land.title}: ${plot.floorAreaSqFt} perches.`,
    alternates: { canonical: `/land/${land.slug}/plots/${plot.slug ?? plot.id}` },
    openGraph: {
      title: `${plot.planName} - ${land.title}`,
      description: `Explore ${plot.planName} at ${land.title}.`,
      url: `/land/${land.slug}/plots/${plot.slug ?? plot.id}`,
      images: [{ url: land.heroImage, alt: plot.planName }],
    },
  });
}

export default async function LandPlotDetailPage({ params }: PlotPageProps) {
  const { slug, plotId } = await params;
  const land = await getLandBySlug(slug);
  if (!land) return notFound();

  const project = landToProjectShape(land);
  const plot = project.floorPlans.find((item) => item.slug === plotId || item.id === plotId);
  if (!plot) return notFound();

  let developer;
  if (land.sellerType === "developer" && land.sellerSlug) {
    developer = await getDeveloperBySlug(land.sellerSlug);
  }

  const otherLands = (await getSimilarLandCandidates(land)).map(landToProjectShape);
  const similarListings = pickSimilarListings(project, otherLands, 4);

  const contactCard = await withPaidSocialLinks(project, developer); // social icons only for paying developers (owner, 2026-12-09)
  return (
    <div className="space-y-8">
      <FloorPlanViewTracker projectSlug={land.slug} floorPlanId={plot.id} floorPlanName={plot.planName} developerSlug={land.sellerSlug ?? ""} />
      <ProjectHero
        project={project}
        titleOverride={plot.planName}
        heroImageOverride={plot.image}
        floorPlan={plot}
        showAmenitiesAndNeighborhoodNav={false}
        backHref={`/land/${land.slug}`}
        backLabel={land.title}
        plansHomesNavLabel="Other plots"
        amenitiesNavLabel="Facilities"
        requestInfoVariant="inquiry"
      />

      <div className="project-page-content">
        <ProjectStatsChips project={project} floorPlan={plot} areaUnit="perches" />
        <ProjectDescriptionSection project={project} floorPlan={plot} />

        <LandDetailsTable rows={buildLandDetailRows(land)} />

        <section id="pricing" className="space-y-3">
          <PricingInformationLayout project={project} floorPlan={plot} />
        </section>

        <KeyFeaturesSection unitFeatures={project.unitFeatures} floorPlan={plot} floorPlanLabel="This plot" />

        <AmenitiesShowcaseSection amenities={project.amenities} gallery={project.gallery} heroImage={project.heroImage} title="Facilities" />

        <PlansAndHomesSection project={project} title="Other plots" excludeFloorPlanId={plot.id} showQuickMoveIns={false} showBedBath={false} planHrefBase={`/land/${land.slug}/plots`} />

        <StatsContactCard project={contactCard.project} developer={contactCard.developer} requestInfoVariant="inquiry" />

        <SimilarListingsSection listings={similarListings} basePath="/land" />
      </div>
    </div>
  );
}
