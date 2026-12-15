import type { Metadata } from "next";
import { HomeClient } from "@/components/marketplace/home-client";
import { getAllProjects } from "@/lib/project-store";
import { getAllLands } from "@/lib/land-store";
import { getAllDevelopers } from "@/lib/developer-store";
import { landToProjectShape } from "@/lib/land-to-project";
import { newListingsCutoff } from "@/lib/new-listings";
import { rotationSeed } from "@/lib/daily-rotation";
import { countFloorPlans, slimForHome } from "@/lib/home-slim";
import { popularSearchGroups } from "@/lib/popular-searches";
import { FeaturedSlot } from "@/components/featured/featured-slot";
import { getHeroSlides } from "@/lib/featured/hero";
import { withSocial } from "@/lib/seo";

// The homepage's own canonical (so www is the one address Google keeps) and a description with the live counts (owner request 2026-12-15:
// the generic sitewide description was used here). Developers counted are the ones with at least one listing.
export async function generateMetadata(): Promise<Metadata> {
  const [projects, lands] = await Promise.all([getAllProjects(), getAllLands()]);
  const developerSlugs = new Set([...projects.map((project) => project.developerSlug), ...lands.filter((land) => land.sellerType === "developer").map((land) => land.sellerSlug)].filter(Boolean));
  const description = `Browse ${projects.length} new housing projects, apartments & land for sale in Sri Lanka from ${developerSlugs.size} developers. Prices, brochures & floor plans in one place.`;
  return withSocial({ description, alternates: { canonical: "/" } }, { path: "/", socialTitle: "LankaNewHomes | New Homes in Sri Lanka" });
}

// Regenerate at most once a minute so admin edits show up without waiting for the next deploy.
export const revalidate = 60;

export default async function Home() {
  const [projects, lands, developers, heroSlides] = await Promise.all([getAllProjects(), getAllLands(), getAllDevelopers(), getHeroSlides()]);

  // Computed here, on the server, so the cached HTML and the client's hydration
  // pass share one cutoff for the 30-day New listings window (see lib/new-listings.ts).
  // Every land plot we know of: plots listed one by one, plus the developer-published plot count of lands that have no rows.
  const landPlotTotal = lands.reduce((total, land) => total + ((land.plots ?? []).length || land.plotCount || 0), 0);

  return (
    <HomeClient
      projects={projects.map(slimForHome)}
      floorPlanCount={countFloorPlans(projects)}
      lands={lands.map(landToProjectShape).map(slimForHome)}
      landPlotTotal={landPlotTotal}
      developers={developers}
      newListingsSince={newListingsCutoff()}
      rotationSeed={rotationSeed()}
      popularSearches={popularSearchGroups(projects, lands)}
      initialHeroAds={heroSlides.length > 0 ? heroSlides : undefined}
      featuredSlots={{
        afterStats: (
          <>
            <FeaturedSlot placement="home-featured-carousel" />
            <FeaturedSlot placement="home-new-launches" />
          </>
        ),
        afterNewListings: (
          <>
            <FeaturedSlot placement="home-developer-of-month" />
            <FeaturedSlot placement="home-logo-bar" />
          </>
        ),
        beforeCities: <FeaturedSlot placement="home-city-tiles" heading="Featured in your city" subheading="One sponsored project in each popular city" />,
      }}
    />
  );
}
