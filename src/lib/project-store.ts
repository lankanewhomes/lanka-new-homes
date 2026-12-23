import { supabaseAdmin } from "@/lib/supabase";
import { memoizeAsync, retryQuery } from "@/lib/retry";
import { listingWithoutPrivateFields } from "@/lib/developer-public";
import type { FloorPlan, Project } from "@/types";

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// Floor plans don't have their own stored slug field (they're a plain array
// on the project's jsonb data, not a separate table) — derive one from the
// plan name at read time instead, same as every other entity's slug in this
// codebase. Deduped within a project in case two plans share a name (e.g.
// two "Type A" entries), so a URL never collides between them.
function withFloorPlanSlugs(floorPlans: FloorPlan[]): FloorPlan[] {
  const seen = new Map<string, number>();
  return floorPlans.map((plan) => {
    const base = toSlug(plan.planName) || plan.id;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return { ...plan, slug: count === 0 ? base : `${base}-${count + 1}` };
  });
}

type ProjectRow = {
  slug: string;
  data: Project;
  created_at: string;
};

// Smallest–largest floor-plan size, e.g. "1,300–1,700" (bare — the "SqFt"
// unit is added where it's shown). These are the developer's own per-plan
// figures, not an estimate, so summarising them as a range stays inside
// docs/supabase-workflow.md Standing Rule 4. Only used when nobody typed a
// range into the floorAreaRange text field, which always wins.
function deriveFloorAreaRange(floorPlans: FloorPlan[]): string {
  const sizes = floorPlans.map((plan) => plan.floorAreaSqFt).filter((size) => Number.isFinite(size) && size > 0);
  if (!sizes.length) return "";
  const min = Math.min(...sizes);
  const max = Math.max(...sizes);
  return min === max ? min.toLocaleString("en-US") : `${min.toLocaleString("en-US")}–${max.toLocaleString("en-US")}`;
}

function rowToProject(row: ProjectRow): Project {
  return listingWithoutPrivateFields(rowToProjectFull(row)); // no private developer fields to visitors (2026-12-23)
}

function rowToProjectFull(row: ProjectRow): Project {
  const floorPlans = withFloorPlanSlugs(row.data.floorPlans ?? []);
  const typedRange = (row.data.floorAreaRange ?? "").trim();
  return {
    ...row.data,
    slug: row.slug,
    floorPlans,
    floorAreaRange: typedRange && typedRange !== "-" ? typedRange : deriveFloorAreaRange(floorPlans) || "-",
    // Row's own created_at (when this listing was actually added to the
    // platform), not row.data — the JSON blob never carried this, so the
    // homepage's "new listings" shelf was sorting by launchDate (the
    // developer's own marketed launch date, often unset) instead, which
    // left it showing the same handful of listings indefinitely.
    createdAt: row.created_at,
  };
}

function projectToRow(project: Project) {
  return {
    slug: project.slug,
    name: project.name,
    developer_slug: project.developerSlug,
    developer_name: project.developerName,
    status: project.status,
    type: project.type,
    starting_price_lkr: project.startingPriceLkr,
    location: project.location,
    city: project.city,
    district: project.district,
    province: project.province,
    neighborhood: project.neighborhood,
    is_featured: Boolean(project.isFeatured),
    is_move_in_now: Boolean(project.isMoveInNow),
    data: project,
  };
}

// A project only counts as unpublished (hidden from the public site) when
// isPublished is explicitly false. Missing/undefined (every project created
// before this field existed) is treated as published, so nothing already
// live silently disappears.
function isPublished(project: Project): boolean {
  return project.isPublished !== false;
}

async function loadAllProjects(): Promise<Project[]> {
  const { data, error } = await retryQuery(() => supabaseAdmin.from("projects").select("slug, data, created_at"));
  if (error) throw new Error(`Failed to load projects: ${error.message}`);
  return (data ?? []).map((row) => rowToProject(row as ProjectRow)).filter(isPublished);
}

const sharedAllProjects = memoizeAsync(loadAllProjects);

// Callers may sort or filter the list, so each gets its own copy of the array.
export async function getAllProjects(): Promise<Project[]> {
  return [...(await sharedAllProjects())];
}

// Unfiltered — includes drafts. Only for internal use (the developer preview
// link, and update/create below where a draft must still be readable/writable).
export async function getProjectBySlugRaw(slug: string): Promise<Project | undefined> {
  const { data, error } = await supabaseAdmin.from("projects").select("slug, data, created_at").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`Failed to load project ${slug}: ${error.message}`);
  return data ? rowToProject(data as ProjectRow) : undefined;
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const project = await getProjectBySlugRaw(slug);
  return project && isPublished(project) ? project : undefined;
}

export async function updateProject(slug: string, changes: Partial<Project>) {
  const existing = await getProjectBySlugRaw(slug);
  if (!existing) return undefined;

  const merged: Project = { ...existing, ...changes, slug };
  const { error } = await supabaseAdmin.from("projects").update(projectToRow(merged)).eq("slug", slug);
  if (error) throw new Error(`Failed to update project ${slug}: ${error.message}`);

  return merged;
}

function defaultProjectFields(input: Partial<Project>): Partial<Project> {
  // Every required (non-optional) field on Project needs a safe fallback here so a
  // minimally-filled create request never crashes a page that assumes it's present
  // (e.g. project.gallery.map(...)).
  return {
    location: input.location || "Location coming soon",
    district: input.district || "",
    city: input.city || "",
    province: input.province || "",
    neighborhood: input.neighborhood || "",
    type: input.type || "Private Residence",
    status: input.status || "Coming Soon",
    launchDate: input.launchDate || new Date().toISOString().slice(0, 10),
    completionYear: input.completionYear || new Date().getFullYear() + 1,
    constructionStatus: input.constructionStatus || "Planning",
    startingPriceLkr: input.startingPriceLkr ?? 0,
    priceRange: input.priceRange || "Contact for pricing",
    bedrooms: input.bedrooms || "-",
    bathrooms: input.bathrooms || "-",
    floorAreaRange: input.floorAreaRange || "-",
    units: input.units ?? 0,
    floors: input.floors ?? 0,
    parking: input.parking || "-",
    security: input.security || "-",
    ownership: input.ownership || "-",
    paymentPlan: input.paymentPlan || "",
    summary: input.summary || input.description || "",
    description: input.description || "",
    heroImage: input.heroImage || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=85&w=2600&auto=format&fit=crop",
    gallery: input.gallery ?? [],
    amenities: input.amenities ?? [],
    floorPlans: input.floorPlans ?? [],
    nearby: input.nearby ?? [],
    coordinates: input.coordinates ?? { lat: 6.9271, lng: 79.8612 },
    contact: input.contact ?? { name: input.developerName ?? "", email: "", phone: "" },
    coDevelopers: input.coDevelopers ?? [],
  };
}

export async function createProject(input: Partial<Project> & { name: string; developerSlug: string; developerName: string }) {
  const { data: existingSlugs, error: slugError } = await supabaseAdmin.from("projects").select("slug");
  if (slugError) throw new Error(`Failed to check existing slugs: ${slugError.message}`);
  const taken = new Set((existingSlugs ?? []).map((row) => row.slug as string));

  const baseSlug = toSlug(input.name) || "new-project";
  let slug = baseSlug;
  let suffix = 2;
  while (taken.has(slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const definedInput = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as Partial<Project>;
  const project = { ...defaultProjectFields(input), ...definedInput, slug } as Project;

  const { error } = await supabaseAdmin.from("projects").insert(projectToRow(project));
  if (error) throw new Error(`Failed to create project: ${error.message}`);

  return getProjectBySlugRaw(slug);
}

// A few published projects by slug (postal code town pages show up to six): one small query instead of loading every project.
export async function getProjectsBySlugs(slugs: string[]): Promise<Project[]> {
  if (!slugs.length) return [];
  const { data, error } = await retryQuery(() => supabaseAdmin.from("projects").select("slug, data, created_at").in("slug", slugs));
  if (error) throw new Error(`Failed to load projects: ${error.message}`);
  const bySlug = new Map((data ?? []).map((row) => [row.slug as string, rowToProject(row as ProjectRow)]));
  return slugs.map((slug) => bySlug.get(slug)).filter((project): project is Project => Boolean(project) && isPublished(project as Project));
}
