import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatCodes, getPostalDistrict, postalDistrictPath, postalDistricts, postalTownPath } from "@/lib/postal-codes";
import { getDistrictListings, getTownListingCounts, type TownListings } from "@/lib/postal-listings";
import { ListingGridCard } from "@/components/marketplace/listing-page";
import { buildBreadcrumbJsonLd, jsonLdScriptProps, withSocial } from "@/lib/seo";

// Every town's postal code in one district (2026-11-24). Static data, see src/lib/postal-codes.ts.
type Props = { params: Promise<{ district: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return postalDistricts.map((district) => ({ district: district.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { district: slug } = await params;
  const district = getPostalDistrict(slug);
  if (!district) return { title: "Postal Codes Not Found", robots: { index: false, follow: false } };
  const path = postalDistrictPath(district.slug);
  const main = district.towns.find((town) => town.slug === district.slug);
  return withSocial({
    title: `${district.name} Postal Codes: All ${district.towns.length} Towns in ${district.name} District`,
    description: `Postal codes (zip codes) of all ${district.towns.length} towns in ${district.name} district, ${district.province} Province, Sri Lanka${main ? `. The postal code of ${main.name} town is ${formatCodes(main)}` : ""}. Listed A to Z.`,
    alternates: { canonical: path },
  }, { path });
}

export default async function PostalDistrictPage({ params }: Props) {
  const { district: slug } = await params;
  const district = getPostalDistrict(slug);
  if (!district) return notFound();

  const main = district.towns.find((town) => town.slug === district.slug);
  const codes = district.towns.flatMap((town) => town.codes).sort();
  const others = postalDistricts.filter((other) => other.province === district.province && other.slug !== district.slug);
  // Listings in this district (2026-12-13). A failed read must never break the page, so it falls back to "none".
  const empty: TownListings = { projects: [], lands: [], projectTotal: 0, landTotal: 0 };
  const [listings, townCounts] = await Promise.all([
    getDistrictListings(district.name).catch(() => empty),
    getTownListingCounts(district.towns.map((town) => town.name)).catch(() => new Map<string, number>()),
  ]);
  // Towns with listings come first (most listings first), then the rest A to Z (owner 2026-12-14).
  const sortedTowns = [...district.towns].sort((a, b) => (townCounts.get(b.name) ?? 0) - (townCounts.get(a.name) ?? 0) || a.name.localeCompare(b.name));
  const hasListings = listings.projects.length + listings.lands.length > 0;
  const breadcrumb = buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Postal codes", href: "/postal-codes" }, { label: `${district.name} district`, href: postalDistrictPath(district.slug) }]);

  return (
    <div className="fdv-page">
      <script {...jsonLdScriptProps(breadcrumb)} />
      <section className="fdv-hero fdv-hero--split" aria-label={`${district.name} district postal codes`}>
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">{district.name} district postal codes.</h1>
            <p className="fdv-hero-sub">
              Postal codes (zip codes) of all {district.towns.length} towns in {district.name} district, {district.province} Province, Sri Lanka.
              {main ? ` The postal code of ${main.name} town is ${formatCodes(main)}.` : ""} Codes in this district run from {codes[0]} to {codes[codes.length - 1]}.
            </p>
            <div className="fdv-hero-ctas">
              <Link href="/postal-codes" className="fdv-cta-final-button">All districts</Link>
              <Link href="/neighborhoods" className="fdv-cta-secondary fdv-hero-explore-link">Browse areas</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="fdv-box fdv-box--gray" aria-label={`Towns in ${district.name} district`}>
        <div className="wdx-section-head" data-reveal>
          <h2>Towns in {district.name} district{townCounts.size > 0 ? ", with listings first" : ", A to Z"}.</h2>
          <p>{district.towns.length} towns</p>
        </div>
        <div className="fdv-box-grid fdv-box-grid--3">
          {sortedTowns.map((town) => (
            <Link key={town.slug} href={postalTownPath(town)} className="fdv-box-card fdv-box-card-link">
              <h3>{town.name}</h3>
              <p>Postal code {formatCodes(town)}</p>
              {townCounts.get(town.name) ? <p style={{ color: "#2e7d4f" }}>{townCounts.get(town.name)} {townCounts.get(town.name) === 1 ? "listing" : "listings"}</p> : null}
            </Link>
          ))}
        </div>
      </section>

      {hasListings ? (
        <section className="fdv-box fdv-box--cream" aria-label={`Homes and land for sale in ${district.name} district`}>
          <div className="wdx-section-head" data-reveal>
            <h2>Homes and land for sale in {district.name} district.</h2>
            <p>{listings.projectTotal + listings.landTotal} listed. Towns with listings show the count above.</p>
          </div>
          {listings.projects.length > 0 ? (
            <div data-reveal>
              <h3 style={{ fontWeight: 400, margin: "0 0 20px" }}>New homes ({listings.projectTotal})</h3>
              <div className="home-card-grid developer-projects-grid listing-carousel">
                {listings.projects.map((project) => (
                  <ListingGridCard key={project.slug} project={project} />
                ))}
              </div>
              {listings.projectTotal > listings.projects.length ? <p><Link href={`/projects?location=${encodeURIComponent(district.name)}`}>See all {listings.projectTotal} new homes in {district.name}</Link></p> : null}
            </div>
          ) : null}
          {listings.lands.length > 0 ? (
            <div data-reveal style={{ marginTop: listings.projects.length > 0 ? 32 : 0 }}>
              <h3 style={{ fontWeight: 400, margin: "0 0 20px" }}>Land for sale ({listings.landTotal})</h3>
              <div className="home-card-grid developer-projects-grid listing-carousel">
                {listings.lands.map((plot) => (
                  <ListingGridCard key={plot.slug} project={plot} basePath="/land" />
                ))}
              </div>
              {listings.landTotal > listings.lands.length ? <p><Link href={`/land?location=${encodeURIComponent(district.name)}`}>See all {listings.landTotal} land listings in {district.name}</Link></p> : null}
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="fdv-box fdv-box--cream" aria-label={`About ${district.name} postal codes`}>
        <div className="wdx-section-head" data-reveal>
          <h2>About postal codes in {district.name} district.</h2>
        </div>
        <p data-reveal>
          {district.name} district{district.nameSi ? ` (${district.nameSi}${district.nameTa ? `, ${district.nameTa}` : ""})` : ""} is in the {district.province} Province of Sri Lanka.
          Each town above has its own five-digit postal code, set by the post office that delivers there. Open a town to see its code,
          the towns around it and the homes and land for sale nearby.
        </p>
        {others.length > 0 ? (
          <p data-reveal>
            Other districts in the {district.province} Province:{" "}
            {others.map((other, index) => (
              <span key={other.slug}>
                {index > 0 ? ", " : ""}
                <Link href={postalDistrictPath(other.slug)}>{other.name} postal codes</Link>
              </span>
            ))}
            . Or see <Link href="/postal-codes">all Sri Lanka postal codes</Link>.
          </p>
        ) : null}
      </section>
    </div>
  );
}
