import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/project-store";
import { getAllDevelopers } from "@/lib/developer-store";
import { getAllLands } from "@/lib/land-store";
import { getAllNeighborhoods } from "@/lib/neighborhood-store";
import { getAllArchitects } from "@/lib/architect-store";
import { getAllInteriorDesigners } from "@/lib/interior-designer-store";
import { getAllMarketingCompanies } from "@/lib/marketing-company-store";
import { getAllSalesCompanies } from "@/lib/sales-company-store";
import { getAllConstructionCompanies } from "@/lib/construction-company-store";
import { toAbsoluteUrl } from "@/lib/seo";
import { allProjectCategories } from "@/lib/listing-categories";
import { colomboPostcodes, postcodePath } from "@/lib/colombo-postcode-pages";
import { LAND_SEO_PAGES, landDistricts } from "@/lib/land-seo-pages";
import { postalDistrictPath, postalDistricts, postalTownPath, postalTowns } from "@/lib/postal-codes";
import { guides } from "@/lib/guides";
import { blogPosts } from "@/lib/blog";
import { constructionCompanyPages } from "@/lib/construction-company-categories";
import type { CompanyProfile } from "@/types";

// Without this, a route with no dynamic API calls is generated once at
// build time and frozen — confirmed live (2026-09-17): production served
// only 5 of 11 real neighborhoods because none had been added since the
// last deploy. Revalidating hourly keeps the sitemap in sync with CMS
// changes between deploys without hitting the DB on every crawl.
export const revalidate = 3600;

// Shared by every partner-directory family (architects, interior designers,
// marketing/sales companies, construction companies) — same list-page +
// profile-page shape (see docs/design.md's "Partner directories" convention).
// includeBasePath is false for construction companies: its base
// "/construction-companies" URL is already in constructionCompanyRoutes
// below (constructionCompanyPages has its own config entry for it), so
// adding it again here would duplicate that sitemap entry.
// Next.js's own sitemap serializer drops <image:loc>${image}</image:loc>
// straight into the XML with zero escaping (confirmed in
// next/dist/build/webpack/loaders/metadata/resolve-route-data.js) — any
// unescaped "&" breaks the whole document. Every Unsplash neighborhood
// hero URL has "&" in its query string (?q=85&w=2400&auto=format...),
// which is exactly what Google Search Console flagged as a parsing error
// (2026-09-18, line 603). Escaping it ourselves is the only fix available
// short of patching Next.js.
function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

// A record with no photo yet (null/undefined heroImage/logo) must not
// produce an <image:loc>null</image:loc> — Google Search Console flagged
// exactly this as an "Invalid URL" parsing error (2026-09-17) on projects,
// developers, and neighborhoods with a missing image.
function imagesOrEmpty(image: string | null | undefined): string[] {
  return image ? [escapeXml(image)] : [];
}

function companyProfileRoutes(basePath: string, companies: CompanyProfile[], now: Date, includeBasePath = true): MetadataRoute.Sitemap {
  return [
    ...(includeBasePath ? [{ url: toAbsoluteUrl(basePath), lastModified: now, changeFrequency: "weekly" as const, priority: 0.5 }] : []),
    ...companies.map((company) => ({
      url: toAbsoluteUrl(`${basePath}/${company.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [developers, projects, lands, neighborhoods, architects, interiorDesigners, marketingCompanies, salesCompanies, constructionCompanies] = await Promise.all([
    getAllDevelopers(),
    getAllProjects(),
    getAllLands(),
    getAllNeighborhoods(),
    getAllArchitects(),
    getAllInteriorDesigners(),
    getAllMarketingCompanies(),
    getAllSalesCompanies(),
    getAllConstructionCompanies(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: toAbsoluteUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: toAbsoluteUrl("/projects"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: toAbsoluteUrl("/developers"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: toAbsoluteUrl("/search"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: toAbsoluteUrl("/neighborhoods"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: toAbsoluteUrl("/guides"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: toAbsoluteUrl("/blog"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: toAbsoluteUrl("/land"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: toAbsoluteUrl("/land/best-land-for-sale-in-colombo"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: toAbsoluteUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: toAbsoluteUrl("/contact"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: toAbsoluteUrl("/press"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: toAbsoluteUrl("/for-developers"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: toAbsoluteUrl("/web-design"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const neighborhoodRoutes: MetadataRoute.Sitemap = neighborhoods.map((neighborhood) => ({
    url: toAbsoluteUrl(`/neighborhoods/${neighborhood.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
    images: imagesOrEmpty(neighborhood.heroImage),
  }));

  // Architects, interior designers, marketing/sales companies, and
  // construction companies all share the same list-page + profile-page
  // shape (docs/design.md's "Partner directories" convention) — the
  // sub-category pages below (/construction-companies/colombo etc.) were
  // already in the sitemap, but the base directories and every individual
  // profile page were missing entirely.
  const partnerDirectoryRoutes: MetadataRoute.Sitemap = [
    ...companyProfileRoutes("/architects", architects, now),
    ...companyProfileRoutes("/interior-designers", interiorDesigners, now),
    ...companyProfileRoutes("/marketing-companies", marketingCompanies, now),
    ...companyProfileRoutes("/sales-companies", salesCompanies, now),
    ...companyProfileRoutes("/construction-companies", constructionCompanies, now, false),
  ];

  const projectCategoryRoutes: MetadataRoute.Sitemap = allProjectCategories.map((category) => ({
    url: toAbsoluteUrl(category.path),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = Object.values(guides).map((guide) => ({
    url: toAbsoluteUrl(guide.path),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const blogRoutes: MetadataRoute.Sitemap = Object.values(blogPosts).filter((post) => !post.draft).map((post) => ({
    url: toAbsoluteUrl(post.path),
    lastModified: post.publishDate,
    changeFrequency: "monthly",
    priority: 0.6,
    images: imagesOrEmpty(post.heroImage),
  }));

  const constructionCompanyRoutes: MetadataRoute.Sitemap = Object.values(constructionCompanyPages).map((config) => ({
    url: toAbsoluteUrl(config.path),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: toAbsoluteUrl(`/projects/${project.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: project.status === "Now Selling" ? 0.8 : 0.7,
    images: imagesOrEmpty(project.heroImage),
  }));

  const developerRoutes: MetadataRoute.Sitemap = developers.map((developer) => ({
    url: toAbsoluteUrl(`/developers/${developer.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
    images: imagesOrEmpty(developer.logo),
  }));

  // Sold land pages are noindex (land/[slug]/page.tsx), so they stay out of the sitemap: listing them sent Google 66 mixed signals
  // ("Excluded by noindex" in Search Console, owner 2026-12-01 "fix it").
  const landRoutes: MetadataRoute.Sitemap = lands.filter((land) => land.status !== "Sold").map((land) => ({
    url: toAbsoluteUrl(`/land/${land.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: land.status === "Available" ? 0.7 : 0.5,
    images: imagesOrEmpty(land.heroImage),
  }));

  // Land keyword pages (cheap / 1 acre / rural / farm): listed only once they have plots; an empty one is noindex.
  const allLands = await getAllLands();
  const landSeoRoutes: MetadataRoute.Sitemap = Object.values(LAND_SEO_PAGES)
    .filter((page) => page.select(allLands).length > 0)
    .map((page) => ({ url: toAbsoluteUrl(page.path), lastModified: now, changeFrequency: "daily" as const, priority: 0.7 }));

  const landDistrictRoutes: MetadataRoute.Sitemap = landDistricts(allLands).map((entry) => ({ url: toAbsoluteUrl(`/land/district/${entry.slug}`), lastModified: now, changeFrequency: "daily" as const, priority: 0.6 }));

  const postcodeRoutes: MetadataRoute.Sitemap = colomboPostcodes(projects).map((n) => ({ url: toAbsoluteUrl(postcodePath(n)), lastModified: now, changeFrequency: "daily" as const, priority: 0.7 }));

  // Postal code pages: the hub, one page per district and one per town (static data, src/lib/postal-codes.ts).
  const postalCodeRoutes: MetadataRoute.Sitemap = [
    { url: toAbsoluteUrl("/postal-codes"), lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 },
    ...postalDistricts.map((district) => ({ url: toAbsoluteUrl(postalDistrictPath(district.slug)), lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...postalTowns.map((town) => ({ url: toAbsoluteUrl(postalTownPath(town)), lastModified: now, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];

  return [...staticRoutes, ...postcodeRoutes, ...postalCodeRoutes, ...landSeoRoutes, ...landDistrictRoutes, ...projectCategoryRoutes, ...guideRoutes, ...blogRoutes, ...constructionCompanyRoutes, ...projectRoutes, ...developerRoutes, ...landRoutes, ...neighborhoodRoutes, ...partnerDirectoryRoutes];
}
