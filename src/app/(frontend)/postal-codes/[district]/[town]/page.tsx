import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatCodes, getPostalTown, nearestTowns, postalDistrictPath, postalTownPath } from "@/lib/postal-codes";
import { buildBreadcrumbJsonLd, clipDescription, jsonLdScriptProps, withSocial } from "@/lib/seo";
import { describeCount, getDistrictListingCounts, getTownListingCounts, getTownListings, type TownCount, type TownListings } from "@/lib/postal-listings";
import { PostalQuickjump } from "@/components/marketplace/postal-quickjump";
import { getNeighborhoodForPostalTown } from "@/lib/postal-neighborhoods";
import { PostalListingSections } from "@/components/marketplace/postal-listing-sections";

// "<Town> postal code" (2026-11-24). Everything on the page comes from the static Sri Lanka Post town list
// (src/lib/postal-codes.ts). The page itself reads NOTHING from the database, on purpose: there are about 2,000 of these, and a
// crawler walking them must not add database reads (2026-11-24: live database reads were timing out the same day these went up).
// Pages are built the first time they are visited and then kept.

type Props = { params: Promise<{ district: string; town: string }> };

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { district, town: townSlug } = await params;
  const town = getPostalTown(district, townSlug);
  if (!town) return { title: "Postal Code Not Found", robots: { index: false, follow: false } };
  const path = postalTownPath(town);
  const codes = formatCodes(town);
  return withSocial({
    // Site audit 2026-12-15: long town names pushed titles to 72 characters and every description past 160. The district moves out of the title when it would not fit.
    title: (`${town.name} Postal Code: ${codes} (${town.district} District)`.length + 16 <= 65 ? `${town.name} Postal Code: ${codes} (${town.district} District)` : `${town.name} Postal Code: ${codes}`),
    description: clipDescription(`The postal code (zip code) of ${town.name} is ${codes}. ${town.name} is in ${town.district} district, ${town.province} Province. See nearby codes and homes for sale.`),
    alternates: { canonical: path },
  }, { path });
}

export default async function PostalTownPage({ params }: Props) {
  const { district, town: townSlug } = await params;
  const town = getPostalTown(district, townSlug);
  if (!town) return notFound();

  const codes = formatCodes(town);
  const plural = town.codes.length > 1;
  const nearestTwelve = nearestTowns(town, 12);
  // Listings in this town (2026-12-13). A failed read must never break a postal code page, so it falls back to "none".
  // The matching area guide, for the hero link back to "Homes & land for sale in {area}" (owner request 2026-12-15).
  const areaGuide = await getNeighborhoodForPostalTown(town);
  const listings: TownListings = await getTownListings(town.name).catch(() => ({ projects: [], lands: [], projectTotal: 0, landTotal: 0 }));
  // Listing counts for the nearby towns, shown on their cards (owner 2026-12-14). A failed read falls back to no counts.
  const nearbyCounts = await getTownListingCounts(nearestTwelve.map(({ town: other }) => other.name)).catch(() => new Map<string, TownCount>());
  // Nearby towns with listings first (most listings first), then the rest nearest first (owner 2026-12-14).
  const nearby = [...nearestTwelve].sort((a, b) => (nearbyCounts.get(b.town.name)?.total ?? 0) - (nearbyCounts.get(a.town.name)?.total ?? 0) || a.km - b.km);
  // For a town with nothing listed: what is listed in its district, and the closest town that has listings (real counts only).
  const districtCount = (await getDistrictListingCounts([town.district]).catch(() => new Map<string, TownCount>())).get(town.district);
  const closestWithListings = [...nearestTwelve].find(({ town: other }) => nearbyCounts.has(other.name));
  const hasListings = listings.projects.length + listings.lands.length > 0;
  const hasMap = Boolean(town.latitude && town.longitude);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${town.latitude},${town.longitude}`;

  const facts: { label: string; value: string }[] = [
    { label: plural ? "Postal codes" : "Postal code", value: codes },
    { label: "District", value: town.district },
    { label: "Province", value: `${town.province} Province` },
    ...(town.nameSi ? [{ label: "Name in Sinhala", value: town.nameSi }] : []),
    ...(town.nameTa ? [{ label: "Name in Tamil", value: town.nameTa }] : []),
    { label: "Country", value: "Sri Lanka" },
  ];

  const breadcrumb = buildBreadcrumbJsonLd([
    { label: "Home", href: "/" },
    { label: "Postal codes", href: "/postal-codes" },
    { label: `${town.district} district`, href: postalDistrictPath(town.districtSlug) },
    { label: town.name, href: postalTownPath(town) },
  ]);
  const place = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: town.name,
    address: { "@type": "PostalAddress", addressLocality: town.name, addressRegion: `${town.province} Province`, postalCode: town.codes[0], addressCountry: "LK" },
    ...(hasMap ? { geo: { "@type": "GeoCoordinates", latitude: town.latitude, longitude: town.longitude } } : {}),
  };

  return (
    <div className="fdv-page postal-page">
      <script {...jsonLdScriptProps(breadcrumb)} />
      <script {...jsonLdScriptProps(place)} />
      <section className="fdv-hero fdv-hero--split" aria-label={`${town.name} postal code`}>
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">{town.name} postal code: {codes}.</h1>
            <p className="fdv-hero-sub">
              The postal {plural ? "codes" : "code"} (zip code) of {town.name}, Sri Lanka {plural ? "are" : "is"} {codes}. {town.name} is in {town.district} district,
              in the {town.province} Province.{plural ? ` ${town.name} has more than one post office, so check which one delivers to your address.` : ""}
            </p>
            <div className="fdv-hero-ctas">
              <Link href={postalDistrictPath(town.districtSlug)} className="fdv-cta-final-button">All {town.district} postal codes</Link>
              {areaGuide ? (
                <Link href={`/neighborhoods/${areaGuide.slug}`} className="fdv-cta-secondary fdv-hero-explore-link">Homes &amp; land for sale in {areaGuide.name}</Link>
              ) : (
                <Link href="/neighborhoods" className="fdv-cta-secondary fdv-hero-explore-link">Area guides</Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <PostalListingSections name={town.name} listings={listings} />
      <PostalQuickjump page="town" hasHomes={listings.projects.length > 0} hasLand={listings.lands.length > 0} />
      {hasListings ? null : (
        <section className="fdv-box fdv-box--home-new" aria-label={`Homes and land in ${town.name}`}>
          <div className="wdx-section-head" data-reveal>
            <h2>Homes and land for sale in {town.name}.</h2>
            <p>Nothing is listed in {town.name} yet. Here is what is for sale close by.</p>
          </div>
          <p data-reveal>
            No new homes or land are listed in {town.name} at the moment.
            {districtCount ? (
              <> {districtCount.total} {districtCount.total === 1 ? "listing is" : "listings are"} for sale elsewhere in {town.district} district:{" "}
                <Link href={postalDistrictPath(town.districtSlug)}>see the {town.district} district listings</Link>.</>
            ) : null}
            {closestWithListings ? (
              <> The closest town with listings is{" "}
                <Link href={postalTownPath(closestWithListings.town)}>{closestWithListings.town.name}</Link>, about {closestWithListings.km < 1 ? "1" : Math.round(closestWithListings.km)} km away, with {describeCount(nearbyCounts.get(closestWithListings.town.name)!)}.</>
            ) : null}
            {" "}You can also browse <Link href="/projects">all new homes for sale</Link>, <Link href="/land">all land for sale</Link> or the{" "}
            <Link href="/neighborhoods">area guides</Link>.
          </p>
        </section>
      )}

      {nearby.length > 0 ? (
        <section className="fdv-box fdv-box--gray" id="nearby" aria-label={`Postal codes near ${town.name}`}>
          <div className="wdx-section-head" data-reveal>
            <h2>Postal codes near {town.name}.</h2>
            <p>The closest towns. Towns with homes or land for sale come first, then the rest nearest first.</p>
          </div>
          <div className="fdv-box-grid fdv-box-grid--3" data-reveal>
            {nearby.map(({ town: other, km }) => (
              <Link key={postalTownPath(other)} href={postalTownPath(other)} className="fdv-box-card fdv-box-card-link">
                <h3>{other.name}</h3>
                <p>Postal code {formatCodes(other)} · about {km < 1 ? "1" : Math.round(km)} km away</p>
                {nearbyCounts.get(other.name) ? <p style={{ color: "#2e7d4f" }}>{describeCount(nearbyCounts.get(other.name)!)}</p> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="fdv-box fdv-box--glance" id="at-a-glance" aria-label={`${town.name} at a glance`}>
        <div className="wdx-section-head" data-reveal>
          <h2>{town.name} at a glance.</h2>
          <p>The postal code of {town.name}, its district and province, and how to address post to it.</p>
        </div>
        <div className="fdv-box-grid fdv-box-grid--3" data-reveal>
          {facts.map((fact) => (
            <div key={fact.label} className="fdv-box-card">
              <h3>{fact.value}</h3>
              <p>{fact.label}</p>
            </div>
          ))}
        </div>
        <p data-reveal style={{ marginTop: 24 }}>
          To address post to {town.name}, write the name and street, then <strong>{town.name}</strong> and the postal code{" "}
          <strong>{town.codes[0]}</strong> on the next line, then Sri Lanka for post from overseas. Online forms that ask for a zip code
          or postcode want the same five digits.
          {hasMap ? <> <a href={mapUrl} target="_blank" rel="noopener noreferrer">See {town.name} on Google Maps</a>.</> : null}
        </p>
      </section>
    </div>
  );
}
