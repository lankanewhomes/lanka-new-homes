import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ListingGridCard } from "@/components/marketplace/listing-page";
import type { TownListings } from "@/lib/postal-listings";
import { buildItemListJsonLd, jsonLdScriptProps } from "@/lib/seo";

// Listing sections for the postal code pages (2026-12-14): new homes and land are two separate sections, one after the other,
// so neither is buried under the other. Shared by the town page and the district page.
export function PostalListingSections({ name, listings }: { name: string; listings: TownListings }) {
  const where = encodeURIComponent(name);
  // Structured data (2026-12-14): the listings shown here as a schema.org ItemList, so search engines read them as a list of listings.
  const itemList = buildItemListJsonLd([
    ...listings.projects.map((project) => ({ name: project.name, url: `/projects/${project.slug}` })),
    ...listings.lands.map((plot) => ({ name: plot.name, url: `/land/${plot.slug}` })),
  ]);
  return (
    <>
      {listings.projects.length + listings.lands.length > 0 ? <script {...jsonLdScriptProps(itemList)} /> : null}
      {listings.projects.length > 0 ? (
        <section className="fdv-box fdv-box--home-new" id="new-homes" aria-label={`New homes for sale in ${name}`}>
          <div className="wdx-section-head" data-reveal>
            <h2>New homes for sale in {name} ({listings.projectTotal}).</h2>
            <p>The latest developments listed in {name} on Lanka New Homes.</p>
          </div>
          <div className="home-card-grid developer-projects-grid listing-carousel" data-reveal>
            {listings.projects.map((project) => (
              <ListingGridCard key={project.slug} project={project} statusBelowTitle />
            ))}
          </div>
          {listings.projectTotal > listings.projects.length ? (
            <p className="postal-see-all" data-reveal>
              <Link href={`/projects?location=${where}`} className="featured-listings-button">
                See all {listings.projectTotal} new homes in {name}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}
      {listings.lands.length > 0 ? (
        <section className="fdv-box fdv-box--home-land" id="land-for-sale" aria-label={`Land for sale in ${name}`}>
          <div className="wdx-section-head" data-reveal>
            <h2>Land for sale in {name} ({listings.landTotal}).</h2>
            <p>Residential, commercial, and agricultural land parcels for sale in {name}, listed by developers and landowners.</p>
          </div>
          <div className="home-card-grid developer-projects-grid listing-carousel" data-reveal>
            {listings.lands.map((plot) => (
              <ListingGridCard key={plot.slug} project={plot} basePath="/land" statusBelowTitle />
            ))}
          </div>
          {listings.landTotal > listings.lands.length ? (
            <p className="postal-see-all" data-reveal>
              <Link href={`/land?location=${where}`} className="featured-listings-button">
                See all {listings.landTotal} land listings in {name}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
