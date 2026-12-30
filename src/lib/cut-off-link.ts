import { supabaseAdmin } from "@/lib/supabase";

// Links cut off in the middle ("/projects/prime-", "/projects/rush-court-5-colombo", "/land/luxora-"): a long address broken over two lines in a
// post or a chat. Google keeps them on its "Not found (404)" list (Search Console export, 2026-12-30, owner: "fix it").

/** Where a cut-off slug should go, given the live slugs that start with it: the one listing it can only be, the section page when the link clearly
 * breaks at a dash but fits several listings, or null (a real 404). */
export function pickCutOffTarget(slug: string, liveSlugs: string[], section: "/projects" | "/land"): string | null {
  if (slug.length < 4 || !/^[a-z0-9-]+$/.test(slug)) return null;
  const matches = liveSlugs.filter((live) => live !== slug && live.startsWith(slug));
  if (matches.length === 1 && slug.length >= 6) return `${section}/${matches[0]}`;
  return matches.length > 0 && slug.endsWith("-") ? section : null;
}

/** Same, reading the slugs from the database (slugs only, not the whole listings). A hidden draft with exactly this slug stays a 404. */
export async function findCutOffTarget(slug: string, section: "/projects" | "/land"): Promise<string | null> {
  if (slug.length < 4 || !/^[a-z0-9-]+$/.test(slug)) return null;
  const { data, error } =
    section === "/land"
      ? await supabaseAdmin.from("lands").select("slug").like("slug", `${slug}%`).limit(20)
      : await supabaseAdmin.from("projects").select("slug, published:data->isPublished").like("slug", `${slug}%`).limit(50);
  if (error || !data) return null; // only a convenience: a failed lookup is a normal 404
  const rows = data as { slug: string; published?: boolean | null }[];
  if (rows.some((row) => row.slug === slug)) return null;
  return pickCutOffTarget(slug, rows.filter((row) => row.published !== false).map((row) => row.slug), section);
}
