import Link from "next/link";
import { ListingGridCard } from "@/components/marketplace/listing-page";
import type { TownListings } from "@/lib/postal-listings";

// Listing sections for the postal code pages (2026-12-14): new homes and land are two separate sections, one after the other,
// so neither is buried under the other. Shared by the town page and the district page.
export function PostalListingSections({ name, listings }: { name: string; listings: TownListings }) {
  const where = encodeURIComponent(name);
  return (
    <>
      {listings.projects.length > 0 ? (
        <section className="fdv-box fdv-box--home-new" id="new-homes" aria-label={`New homes for sale in ${name}`}>
          <div className="wdx-section-head" data-reveal>
            <h2>New homes for sale in {name} ({listings.projectTotal}).</h2>
            <p>The latest developments listed in {name} on Lanka New Homes.</p>
          </div>
          <div className="home-card-grid developer-projects-grid listing-carousel" data-reveal>
            {listings.projects.map((project) => (
              <ListingGridCard key={project.slug} project={project} />
            ))}
          </div>
          {listings.projectTotal > listings.projects.length ? (
            <p className="postal-see-all" data-reveal><Link href={`/projects?location=${where}`}>See all {listings.projectTotal} new homes in {name}</Link></p>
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
              <ListingGridCard key={plot.slug} project={plot} basePath="/land" />
            ))}
          </div>
          {listings.landTotal > listings.lands.length ? (
            <p className="postal-see-all" data-reveal><Link href={`/land?location=${where}`}>See all {listings.landTotal} land listings in {name}</Link></p>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
