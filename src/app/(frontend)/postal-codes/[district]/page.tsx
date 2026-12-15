import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatCodes, getPostalDistrict, postalDistrictPath, postalDistricts, postalTownPath } from "@/lib/postal-codes";
import { getDistrictListings, getTownListingCounts, type TownCount, type TownListings } from "@/lib/postal-listings";
import { PostalDirectory, type PostalDirGroup } from "@/components/marketplace/postal-directory";
import { PostalQuickjump } from "@/components/marketplace/postal-quickjump";
import { PostalListingSections } from "@/components/marketplace/postal-listing-sections";
import { buildBreadcrumbJsonLd, clipDescription, jsonLdScriptProps, withSocial } from "@/lib/seo";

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
    title: `${district.name} Postal Codes: All ${district.towns.length} Towns`,
    description: clipDescription(`Postal codes (zip codes) of all ${district.towns.length} towns in ${district.name} district, ${district.province} Province${main ? `. ${main.name} town: ${formatCodes(main)}` : ""}. Towns with homes or land for sale come first.`),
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
    getTownListingCounts(district.towns.map((town) => town.name)).catch(() => new Map<string, TownCount>()),
  ]);
  // Towns with listings come first (most listings first), then the rest A to Z (owner 2026-12-14).
  const sortedTowns = [...district.towns].sort((a, b) => (townCounts.get(b.name)?.total ?? 0) - (townCounts.get(a.name)?.total ?? 0) || a.name.localeCompare(b.name));
  // Towns as cards like /neighborhoods: first a card of towns with listings (most first), then one card per letter, A to Z.
  const townItem = (town: (typeof sortedTowns)[number]) => {
    const count = townCounts.get(town.name);
    return { href: postalTownPath(town), name: town.name, detail: formatCodes(town), count: count ? `${count.total} ${count.total === 1 ? "listing" : "listings"}` : undefined, listed: Boolean(count) };
  };
  const listedTowns = sortedTowns.filter((town) => townCounts.get(town.name));
  const byLetter = new Map<string, typeof sortedTowns>();
  for (const town of sortedTowns) {
    if (townCounts.get(town.name)) continue;
    const letter = town.name.charAt(0).toUpperCase();
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), town]);
  }
  const townGroups: PostalDirGroup[] = [
    ...(listedTowns.length > 0 ? [{ id: "with-listings", label: "Towns with listings", chip: "With listings", meta: `${listedTowns.length} ${listedTowns.length === 1 ? "town" : "towns"}`, badge: listedTowns.reduce((sum, town) => sum + (townCounts.get(town.name)?.total ?? 0), 0), items: listedTowns.map(townItem) }] : []),
    ...[...byLetter.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([letter, towns]) => ({ id: `towns-${letter.toLowerCase()}`, label: letter, meta: `${towns.length} ${towns.length === 1 ? "town" : "towns"}`, items: towns.map(townItem) })),
  ];
  const breadcrumb = buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Postal codes", href: "/postal-codes" }, { label: `${district.name} district`, href: postalDistrictPath(district.slug) }]);

  return (
    <div className="fdv-page postal-page">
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

      <PostalListingSections name={district.name} listings={listings} />
      <PostalQuickjump page="district" hasHomes={listings.projects.length > 0} hasLand={listings.lands.length > 0} homeTotal={listings.projectTotal} landTotal={listings.landTotal} />

      <section className="fdv-box fdv-box--gray" id="towns" aria-label={`Towns in ${district.name} district`}>
        <div className="wdx-section-head" data-reveal>
          <h2>Towns in {district.name} district{townCounts.size > 0 ? ", with listings first" : ", A to Z"}.</h2>
          <p>{district.towns.length} towns, each with its own postal code.{townCounts.size > 0 ? " Towns with homes and land for sale come first, with the number of listings." : ""}</p>
        </div>
        <PostalDirectory groups={townGroups} searchLabel={`Search a town or postal code in ${district.name}`} chipsLabel="Jump to a letter" />
      </section>

      <section className="fdv-box fdv-box--about" id="about" aria-label={`About ${district.name} postal codes`}>
        <div className="wdx-section-head" data-reveal>
          <h2>About postal codes in {district.name} district.</h2>
          <p>How the codes in {district.name} district work, and the other districts in the {district.province} Province.</p>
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
