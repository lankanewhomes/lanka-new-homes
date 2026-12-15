import { supabaseAdmin } from "@/lib/supabase";
import { memoizeAsync, retryQuery } from "@/lib/retry";
import { postalTownForArea, type PostalTown } from "@/lib/postal-codes";

// Which area guide (/neighborhoods/*) belongs to which postal town, so the postal code pages can link back to
// "Homes & land for sale in {area}" (owner request 2026-12-15). One light read (slug, name, district) cached for five minutes;
// the pairing uses the same rule as the area guide's own "Postal code" chip (postalTownForArea).
type Row = { slug: string; name: string; district: string | null; published: string | null };

async function load(): Promise<Map<string, { slug: string; name: string }>> {
  const { data, error } = await retryQuery(() => supabaseAdmin.from("neighborhoods").select("slug, name, district:data->>district, published:data->>isPublished").limit(1000));
  if (error) throw new Error(`Failed to load neighborhoods for postal links: ${error.message}`);
  const byTown = new Map<string, { slug: string; name: string }>();
  for (const row of (data ?? []) as Row[]) {
    if (row.published === "false") continue;
    const town = postalTownForArea({ name: row.name, slug: row.slug, district: row.district });
    if (!town) continue;
    const key = `${town.districtSlug}/${town.slug}`;
    if (!byTown.has(key)) byTown.set(key, { slug: row.slug, name: row.name });
  }
  return byTown;
}

const shared = memoizeAsync(load, 5 * 60_000);

/** The area guide for a postal town, if there is one. Never throws: the postal page works without it. */
export async function getNeighborhoodForPostalTown(town: Pick<PostalTown, "districtSlug" | "slug">): Promise<{ slug: string; name: string } | undefined> {
  try {
    return (await shared()).get(`${town.districtSlug}/${town.slug}`);
  } catch {
    return undefined;
  }
}
