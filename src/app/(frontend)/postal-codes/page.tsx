import type { Metadata } from "next";
import Link from "next/link";
import { POPULAR_POSTAL_TOWNS, formatCodes, getPostalTown, postalDistrictPath, postalDistricts, postalTownPath, postalTowns, type PostalTown } from "@/lib/postal-codes";
import { PostalQuickjump } from "@/components/marketplace/postal-quickjump";
import { PostalList } from "@/components/marketplace/postal-list";
import { PostalDirectory, type PostalDirGroup } from "@/components/marketplace/postal-directory";
import { getDistrictListingCounts, getTownListingCounts, type TownCount } from "@/lib/postal-listings";
import { buildBreadcrumbJsonLd, jsonLdScriptProps, withSocial } from "@/lib/seo";

// Hub for the postal code pages (2026-11-24). Static data, see src/lib/postal-codes.ts.
const PATH = "/postal-codes";
const TITLE = "Sri Lanka Postal Codes: Find the Code of Any Town";
const DESCRIPTION = `Postal codes (zip codes) for ${postalTowns.length.toLocaleString("en-US")} towns in all 25 districts of Sri Lanka, including Colombo 1 to 15, Kandy and Galle. Pick a district.`;

export const metadata: Metadata = withSocial({ title: TITLE, description: DESCRIPTION, alternates: { canonical: PATH } }, { path: PATH });

export const revalidate = 3600;

// Compact rows (2026-12-15): "5 listings", the split is on the town page.
const shortCount = (count?: TownCount) => (count ? `${count.total} ${count.total === 1 ? "listing" : "listings"}` : undefined);

export default async function PostalCodesHubPage() {
  // Listings per district (2026-12-14). A failed read must never break the hub, so it falls back to "none".
  const districtCounts = await getDistrictListingCounts(postalDistricts.map((district) => district.name)).catch(() => new Map<string, TownCount>());
  // Districts with listings first (most listings first), then the rest A to Z (owner 2026-12-14).
  const sortedDistricts = [...postalDistricts].sort((a, b) => (districtCounts.get(b.name)?.total ?? 0) - (districtCounts.get(a.name)?.total ?? 0) || a.name.localeCompare(b.name));
  // Districts grouped by province, in the same card layout as /neighborhoods (owner 2026-12-15). Provinces with the most listings first.
  const provinces = new Map<string, typeof sortedDistricts>();
  for (const district of sortedDistricts) provinces.set(district.province, [...(provinces.get(district.province) ?? []), district]);
  const provinceGroups: PostalDirGroup[] = [...provinces.entries()]
    .map(([province, districts]) => {
      const listings = districts.reduce((sum, district) => sum + (districtCounts.get(district.name)?.total ?? 0), 0);
      return {
        id: `province-${province.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        label: `${province} Province`,
        chip: province,
        meta: `${districts.length} ${districts.length === 1 ? "district" : "districts"} · ${districts.reduce((sum, district) => sum + district.towns.length, 0).toLocaleString("en-US")} towns`,
        badge: listings,
        listings,
        items: districts.map((district) => {
          // "94 homes · 135 land", like the /neighborhoods rows (owner 2026-12-15: drop the town count).
          const count = districtCounts.get(district.name);
          const homes = count?.projects ?? 0;
          const land = count?.lands ?? 0;
          return { href: postalDistrictPath(district.slug), name: `${district.name} district`, count: `${homes} ${homes === 1 ? "new home" : "new homes"} · ${land} land`, listed: homes + land > 0 };
        }),
      };
    })
    .sort((a, b) => b.listings - a.listings || a.label.localeCompare(b.label));
  const popular = POPULAR_POSTAL_TOWNS.map(([district, town]) => getPostalTown(district, town)).filter((town): town is PostalTown => Boolean(town));
  const colombo = postalDistricts.find((district) => district.slug === "colombo");
  const colomboCity = (colombo?.towns ?? []).filter((town) => /^Colombo \d+$/.test(town.name));
  // Listing counts on the town cards too (owner 2026-12-14). A failed read falls back to no counts.
  const townCounts = await getTownListingCounts([...popular, ...colomboCity].map((town) => town.name)).catch(() => new Map<string, TownCount>());
  const breadcrumb = buildBreadcrumbJsonLd([{ label: "Home", href: "/" }, { label: "Postal codes", href: PATH }]);

  return (
    <div className="fdv-page postal-page">
      <PostalQuickjump page="hub" />
      <script {...jsonLdScriptProps(breadcrumb)} />
      <section className="fdv-hero fdv-hero--split" aria-label="Sri Lanka postal codes">
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">Sri Lanka postal codes.</h1>
            <p className="fdv-hero-sub">
              Find the postal code (zip code) of any town in Sri Lanka. {postalTowns.length.toLocaleString("en-US")} towns in all {postalDistricts.length} districts,
              from the Sri Lanka Post town list. Pick a district, or go straight to a town below.
            </p>
            <div className="fdv-hero-ctas">
              <Link href={postalDistrictPath("colombo")} className="fdv-cta-final-button">Colombo postal codes</Link>
              <Link href="/neighborhoods" className="fdv-cta-secondary fdv-hero-explore-link">Browse areas</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="fdv-box fdv-box--gray" id="districts" aria-label="Postal codes by district">
        <div className="wdx-section-head" data-reveal>
          <h2>Postal codes by district.</h2>
          <p>All {postalDistricts.length} districts. Pick one to see the postal code of every town in it.{districtCounts.size > 0 ? " Districts with homes and land for sale come first, with the number of listings." : ""}</p>
        </div>
        <PostalDirectory groups={provinceGroups} searchLabel="Search a district, e.g. Kandy" chipsLabel="Jump to a province" />
      </section>

      <section className="fdv-box fdv-box--gray" id="popular" aria-label="Most searched postal codes">
        <div className="wdx-section-head" data-reveal>
          <h2>Most searched postal codes.</h2>
          <p>The towns people look up most, with their postal codes. Open a town to see the nearby codes and any homes and land for sale there.</p>
        </div>
        <PostalList
          columns={3}
          searchLabel="Search a town or postal code"
          listedToggle
          items={popular.map((town) => ({ href: postalTownPath(town), name: town.name, detail: formatCodes(town), count: shortCount(townCounts.get(town.name)) }))}
        />
      </section>

      {colomboCity.length > 0 ? (
        <section className="fdv-box fdv-box--gray" id="colombo-zones" aria-label="Colombo 1 to 15 postal codes">
          <div className="wdx-section-head" data-reveal>
            <h2>Colombo 1 to 15 postal codes.</h2>
            <p>The postal code of each Colombo city zone. Open a zone to see its nearby codes and any homes and land for sale there.</p>
          </div>
          <PostalList
            columns={3}
            searchLabel="Search a Colombo zone, e.g. Colombo 5"
            listedToggle
            items={colomboCity.map((town) => ({ href: postalTownPath(town), name: town.name, detail: formatCodes(town), count: shortCount(townCounts.get(town.name)) }))}
          />
        </section>
      ) : null}

      <section className="fdv-box fdv-box--about" id="about" aria-label="About Sri Lanka postal codes">
        <div className="wdx-section-head" data-reveal>
          <h2>How postal codes work in Sri Lanka.</h2>
          <p>Every town has its own five-digit code, and the first digits show the area it belongs to.</p>
        </div>
        <p data-reveal>
          A Sri Lankan postal code has five digits and belongs to the post office that delivers to a town. The first digit shows the
          region: codes starting with 0 are Colombo city (Colombo 1 is 00100, Colombo 15 is 01500), 1 is the rest of the Western
          Province, 2 is the Central Province, and so on around the island. Write the code on its own line under the town name when you
          address a letter, a parcel or an online order. People also call it a zip code or a postcode: in Sri Lanka they all mean the
          same five-digit number.
        </p>
        <p data-reveal>
          LankaNewHomes lists new homes and land for sale across Sri Lanka, so each town page also links to the homes and land plots
          for sale there. Start with <Link href="/projects">new homes for sale</Link>, <Link href="/land">land for sale</Link> or the{" "}
          <Link href="/neighborhoods">area guides</Link>.
        </p>
      </section>
    </div>
  );
}
