import { supabaseAdmin } from "@/lib/supabase";
import { memoizeAsync, retryQuery } from "@/lib/retry";
import { getProjectsBySlugs } from "@/lib/project-store";
import { getLandsBySlugs } from "@/lib/land-store";
import { landToProjectShape } from "@/lib/land-to-project";
import type { Project } from "@/types";

// Listings shown on a postal code town page (2026-12-13, owner: "add listings to postal that match to it").
// A listing belongs to a town when its city is the town, or one comma-separated part of its location is ("Hokandara, Colombo").
// Whole-part matches only, so "Galle" never picks up "Galle Road". Zone numbers ignore a leading zero ("Colombo 05" = "Colombo 5").
//
// The town pages deliberately read little from the database (about 2,000 of them, and crawlers walk them). So this never loads
// every listing: one small index (slug, city, location; about 500 rows, no photos or plots) is shared for five minutes, and only
// the few listings that match the town are read in full.

export type ListingIndexRow = { slug: string; city: string | null; location: string | null; district?: string | null };
export type ListingIndex = { projects: ListingIndexRow[]; lands: ListingIndexRow[] };

const norm = (value: unknown): string =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\b0+(\d)/g, "$1");

export function matchingSlugs(rows: ListingIndexRow[], townName: string): string[] {
  const town = norm(townName);
  if (!town) return [];
  return rows
    .filter((row) => norm(row.city) === town || String(row.location ?? "").split(",").some((part) => norm(part) === town))
    .map((row) => row.slug);
}

async function loadIndex(): Promise<ListingIndex> {
  const [projects, lands] = await Promise.all([
    retryQuery(() => supabaseAdmin.from("projects").select("slug, city, location, district, published:data->>isPublished").limit(2000)),
    retryQuery(() => supabaseAdmin.from("lands").select("slug, city, district, location:data->>location").limit(2000)),
  ]);
  if (projects.error) throw new Error(`Failed to load the project index: ${projects.error.message}`);
  if (lands.error) throw new Error(`Failed to load the land index: ${lands.error.message}`);
  return {
    // Same rule as the project store: only an explicit isPublished: false hides a project.
    projects: ((projects.data ?? []) as (ListingIndexRow & { published?: string | null })[]).filter((row) => row.published !== "false"),
    lands: (lands.data ?? []) as ListingIndexRow[],
  };
}

const sharedIndex = memoizeAsync(loadIndex, 5 * 60_000);

export type TownListings = { projects: Project[]; lands: Project[]; projectTotal: number; landTotal: number };

export async function getTownListings(townName: string, limit = 6): Promise<TownListings> {
  const index = await sharedIndex();
  const projectSlugs = matchingSlugs(index.projects, townName);
  const landSlugs = matchingSlugs(index.lands, townName);
  const [projects, lands] = await Promise.all([getProjectsBySlugs(projectSlugs.slice(0, limit)), getLandsBySlugs(landSlugs.slice(0, limit))]);
  return { projects, lands: lands.map(landToProjectShape), projectTotal: projectSlugs.length, landTotal: landSlugs.length };
}

/** How many listings each town has, for the "N listed" note on the district page's town cards. Towns with none are left out. */
export async function getTownListingCounts(townNames: string[]): Promise<Map<string, number>> {
  const index = await sharedIndex();
  const counts = new Map<string, number>();
  for (const name of townNames) {
    const total = matchingSlugs(index.projects, name).length + matchingSlugs(index.lands, name).length;
    if (total > 0) counts.set(name, total);
  }
  return counts;
}

/** Listings anywhere in a district (its own district column), newest index order, up to `limit` of each kind. */
export async function getDistrictListings(districtName: string, limit = 6): Promise<TownListings> {
  const index = await sharedIndex();
  const district = norm(districtName);
  const inDistrict = (rows: ListingIndexRow[]) => rows.filter((row) => norm(row.district) === district).map((row) => row.slug);
  const projectSlugs = inDistrict(index.projects);
  const landSlugs = inDistrict(index.lands);
  const [projects, lands] = await Promise.all([getProjectsBySlugs(projectSlugs.slice(0, limit)), getLandsBySlugs(landSlugs.slice(0, limit))]);
  return { projects, lands: lands.map(landToProjectShape), projectTotal: projectSlugs.length, landTotal: landSlugs.length };
}


/** Homes plus land in each district (its own district column), for the district cards on the /postal-codes hub. Districts with none are left out. */
export async function getDistrictListingCounts(districtNames: string[]): Promise<Map<string, number>> {
  const index = await sharedIndex();
  const counts = new Map<string, number>();
  for (const name of districtNames) {
    const key = norm(name);
    const total = [...index.projects, ...index.lands].filter((row) => norm(row.district) === key).length;
    if (total > 0) counts.set(name, total);
  }
  return counts;
}
