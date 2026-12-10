import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'
import { supabaseAdmin } from '@/lib/supabase'
import { insertLead } from '@/lib/tracking-db'
import { planRotationWeight } from '@/lib/packages'
import { resolvePublishedAt } from '@/lib/new-listings'
import { effectivePlanTier } from './sync-developer-plan'

// Payload -> Supabase, one-way: whatever gets saved in Payload overwrites
// the matching Supabase row (same slug) so the existing frontend — which
// still reads Supabase directly, not Payload — picks it up. A failure here
// is logged but never blocks the Payload save itself (Supabase being slow/
// down shouldn't stop someone from editing in the admin panel).
async function safeSync(req: PayloadRequest, label: string, fn: () => Promise<void>) {
  try {
    await fn()
  } catch (err) {
    req.payload.logger.error(`Supabase sync failed (${label}): ${err instanceof Error ? err.message : err}`)
  }
}

// Deleting a doc in Payload only removes it from Payload's own tables —
// nothing tells the mirrored Supabase row (what the live site/sitemap
// actually reads) to go away too, so it stays live forever, orphaned.
// Found 2026-09-17: deleted test developer profiles and an old test
// project kept showing up on the live site and in the sitemap (Google
// Search Console flagged the latter as broken <image:loc>null</image:loc>
// entries). Every collection with a slug-keyed upsert above needs the
// matching delete here — same table, same slug.
function slugDeleteHook(table: string): CollectionAfterDeleteHook {
  return async ({ doc, req }) => {
    const slug = (doc as AnyDoc).slug as string | undefined
    if (!slug) return doc
    await safeSync(req, `delete ${table} ${slug}`, async () => {
      const { error } = await supabaseAdmin.from(table).delete().eq('slug', slug)
      if (error) throw new Error(error.message)
    })
    return doc
  }
}

function relId(value: unknown): string | number | undefined {
  if (value && typeof value === 'object' && 'id' in value) return (value as { id: string | number }).id
  return value as string | number | undefined
}

// Resolves a relationship field (id, or already-populated doc) to its
// slug/name — re-fetching by id when the hook's `doc` wasn't populated at
// the depth this save happened at.
async function resolveSlugName(req: PayloadRequest, collection: string, value: unknown): Promise<{ slug?: string; name?: string }> {
  if (!value) return {}
  if (typeof value === 'object' && 'slug' in (value as object)) {
    const v = value as { slug?: string; name?: string }
    return { slug: v.slug, name: v.name }
  }
  const id = relId(value)
  if (!id) return {}
  const doc = await req.payload
    .findByID({ collection: collection as never, id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
  return doc ? { slug: (doc as { slug?: string }).slug, name: (doc as { name?: string }).name } : {}
}

async function resolveSlugList(req: PayloadRequest, collection: string, values: unknown[] | undefined | null): Promise<string[]> {
  if (!values?.length) return []
  const resolved = await Promise.all(values.map((v) => resolveSlugName(req, collection, v)))
  return resolved.map((r) => r.slug).filter((slug): slug is string => Boolean(slug))
}

// A select+"(Other)" text pair (see shared-fields.ts's selectWithOther) ->
// one effective plain value, matching what the legacy (pre-Payload) fields
// always expected. The two fields are independent (no dropdown "Other"
// sentinel value) — whichever one was actually filled in wins, with the
// free-text "(Other)" field taking priority since it's only ever filled in
// when the dropdown didn't have the right option.
function resolveOther(value: unknown, other: unknown): string | undefined {
  const otherStr = typeof other === 'string' ? other.trim() : ''
  if (otherStr) return otherStr
  return (value as string) || undefined
}

type AnyDoc = Record<string, unknown>

// floorPlans' planType/basement/garage are each selectWithOther pairs (see
// Projects.ts) — collapse each down to a flat value the frontend's
// FloorPlan type expects.
// Every selectWithOther pair on a floor plan collapses to one value.
const FLOOR_PLAN_SELECT_WITH_OTHER = [
  'planType', 'basement', 'garage', 'parkingType',
  'aspect', 'view', 'storage', 'utilityArea', 'maidsRoom', 'studyRoom', 'pantry',
  'handoverCondition', 'furnishing', 'acProvision', 'hotWater',
]

function resolveFloorPlans(raw: unknown): AnyDoc[] {
  if (!Array.isArray(raw)) return []
  return raw.map((plan) => {
    const p = { ...(plan as AnyDoc) }
    for (const field of FLOOR_PLAN_SELECT_WITH_OTHER) {
      p[field] = resolveOther(p[field], p[`${field}_other`])
      delete p[`${field}_other`]
    }
    return p
  })
}

// unitFeatures' key/field/value are each selectWithOther pairs (see
// shared-fields.ts's unitFeaturesField) — collapse every pair down to the
// flat {key, label, items: [{field, value}]} shape the frontend's
// normalizeUnitFeaturesForDisplay expects, same idea as resolveOther above
// but applied through the nested array.
function resolveUnitFeatures(raw: unknown): AnyDoc[] {
  if (!Array.isArray(raw)) return []
  return raw.map((group) => {
    const g = group as AnyDoc
    return {
      key: resolveOther(g.key, g.key_other) ?? '',
      label: g.label,
      items: (Array.isArray(g.items) ? (g.items as AnyDoc[]) : []).map((item) => ({
        field: resolveOther(item.field, item.field_other) ?? '',
        value: resolveOther(item.value, item.value_other) ?? '',
      })),
    }
  })
}

export const syncProjectToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `project ${d.slug}`, async () => {
    const [developer, architect, marketing, sales, interiorDesigner, neighborhoodRel] = await Promise.all([
      resolveSlugName(req, 'developers', d.developer),
      resolveSlugName(req, 'architects', d.architect),
      resolveSlugName(req, 'marketing-companies', d.marketing_company),
      resolveSlugName(req, 'sales-companies', d.sales_company),
      resolveSlugName(req, 'interior-designers', d.interior_designer),
      resolveSlugName(req, 'neighborhoods', d.neighborhood),
    ])
    const [additionalDeveloperSlugs, additionalBuilderSlugs] = await Promise.all([
      resolveSlugList(req, 'developers', d.additional_developers as unknown[]),
      resolveSlugList(req, 'construction-companies', d.additional_builders as unknown[]),
    ])

    const seo = (d.seo as AnyDoc) ?? {}
    const placements = ((d.placements as AnyDoc[]) ?? []).map((p) => ({
      page: p.page,
      startDate: p.start_date,
      endDate: p.end_date,
    }))

    // "Went live" moment for the homepage's 30-day New listings window
    // (lib/new-listings.ts): stamped the first time the project syncs as
    // published, then kept. Read from the existing Supabase row (no Payload
    // schema change — it lives in the row's `data` JSON). A failed lookup just
    // skips the stamp this time; the shelf then falls back to created_at.
    let publishedAt: string | undefined
    try {
      const { data: existingRow } = await supabaseAdmin.from('projects').select('data, created_at').eq('slug', d.slug).maybeSingle()
      const existingData = (existingRow?.data ?? null) as AnyDoc | null
      publishedAt = resolvePublishedAt({
        isPublishedNow: d.isPublished !== false,
        existing: existingRow
          ? {
              publishedAt: typeof existingData?.publishedAt === 'string' ? existingData.publishedAt : undefined,
              wasLive: existingData?.isPublished !== false,
              createdAt: typeof existingRow.created_at === 'string' ? existingRow.created_at : undefined,
            }
          : null,
        nowIso: new Date().toISOString(),
      })
    } catch (err) {
      req.payload.logger.warn(`Could not resolve publishedAt for ${d.slug}: ${err instanceof Error ? err.message : err}`)
    }

    // The main contractor links to its construction-company page when it is one of the builders credited on the project.
    let contractorSlug: string | undefined
    try {
      const first = String(d.contractor ?? '').split('\n')[0].trim()
      const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '')
      if (first && additionalBuilderSlugs.length) {
        const builders = await req.payload.find({ collection: 'construction-companies', where: { slug: { in: additionalBuilderSlugs } }, limit: 20, depth: 0, overrideAccess: true, req })
        contractorSlug = (builders.docs as unknown as AnyDoc[]).find((b) => norm(String(b.name ?? '')) === norm(first))?.slug as string | undefined
      }
    } catch { /* the contractor stays plain text */ }

    const project: AnyDoc = {
      ...d,
      ...(contractorSlug ? { contractorSlug } : {}),
      ...(publishedAt ? { publishedAt } : {}),
      developerSlug: developer.slug ?? d.developerSlug,
      developerName: developer.name ?? d.developerName,
      architectSlug: architect.slug,
      architectName: architect.name,
      marketingCompanySlug: marketing.slug,
      marketingCompanyName: marketing.name,
      salesCompanySlug: sales.slug,
      salesCompanyName: sales.name,
      interiorDesignerSlug: interiorDesigner.slug,
      interiorDesignerName: interiorDesigner.name,
      // A listing spread over several towns lists them all ("Ahangama, Weligama, Mirissa"); the linked page stays the relation's.
      neighborhood: typeof d.neighborhood_other === 'string' && d.neighborhood_other.includes(',') ? d.neighborhood_other : (neighborhoodRel.name ?? d.neighborhood_other ?? ''),
      neighborhoodSlug: neighborhoodRel.slug,
      district: resolveOther(d.district, d.district_other) ?? '',
      city: resolveOther(d.city, d.city_other) ?? '',
      province: resolveOther(d.province, d.province_other) ?? '',
      ownership: resolveOther(d.ownership, d.ownership_other),
      constructionStatus: resolveOther(d.constructionStatus, d.constructionStatus_other),
      paymentPlanBadge: resolveOther(d.paymentPlanBadge, d.paymentPlanBadge_other),
      availabilityBadge: resolveOther(d.availabilityBadge, d.availabilityBadge_other),
      marketingBadges: d.marketingBadges,
      locationBadges: d.locationBadges,
      security: resolveOther(d.security, d.security_other),
      parkingType: resolveOther(d.parkingType, d.parkingType_other),
      electricity: resolveOther(d.electricity, d.electricity_other),
      tapWater: resolveOther(d.tapWater, d.tapWater_other),
      type: resolveOther(d.type, d.type_other) ?? '',
      unitFeatures: resolveUnitFeatures(d.unitFeatures),
      floorPlans: resolveFloorPlans(d.floorPlans),
      isFeatured: Boolean(d.featured),
      additionalDeveloperSlugs,
      additionalBuilderSlugs,
      placements,
      completenessScore: d.completeness_score,
      viewCount: d.view_count,
      saveCount: d.save_count,
      leadCount: d.lead_count,
      paidBoost: d.paid_boost,
      finalScore: d.final_score,
      verification: {
        developerVerified: d.verification_developer_verified,
        addressVerified: d.verification_address_verified,
        priceVerified: d.verification_price_verified,
        floorPlansVerified: d.verification_floor_plans_verified,
        completionDateVerified: d.verification_completion_date_verified,
        ownershipVerified: d.verification_ownership_verified,
        documentsVerified: d.verification_documents_verified,
      },
      seoTitle: seo.seoTitle,
      seoDescription: seo.seoDescription,
      ogImage: seo.ogImage,
      canonicalUrl: seo.canonicalUrl,
      noIndex: seo.noIndex,
    }

    const row = {
      slug: d.slug,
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
    }
    const { error } = await supabaseAdmin.from('projects').upsert(row, { onConflict: 'slug' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncProjectDeleteToSupabase = slugDeleteHook('projects')

export const syncDeveloperToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `developer ${d.slug}`, async () => {
    const developer: AnyDoc = {
      slug: d.slug,
      name: d.name,
      logo: d.logo,
      description: d.description,
      location: d.location ?? '',
      establishedYear: d.establishedYear,
      yearsInBusiness: d.yearsInBusiness,
      activeProjects: d.activeProjects,
      completedProjects: d.completedProjects,
      coDevelopers: d.coDevelopers,
      officeHours: d.officeHours,
      awards: d.awards,
      website: d.website,
      email: d.contact_email,
      phone: d.contact_phone,
      socialLinks: d.socialLinks,
      verificationStatus: d.verification_status,
      hiddenFromSite: Boolean(d.hide_from_site) || undefined,
      siteStats: d.siteStats ?? undefined,
      // "Verified Developer" badge (company confirmed an email on its own domain).
      domainVerified: Boolean(d.domain_verified),
      verifiedDomain: d.verified_domain ?? undefined,
      // "Responds within 24 hours" — computed by src/lib/response-badge.ts.
      respondsWithinHour: Boolean((d.response_stats as AnyDoc | undefined)?.responds_within_hour),
      responseStats: d.response_stats
        ? {
            withinHourRate: (d.response_stats as AnyDoc).within_hour_rate,
            medianMinutes: (d.response_stats as AnyDoc).median_minutes,
            sampleSize: (d.response_stats as AnyDoc).sample_size,
            computedAt: (d.response_stats as AnyDoc).computed_at,
          }
        : undefined,
      seoTitle: (d.seo as AnyDoc)?.seoTitle,
      seoDescription: (d.seo as AnyDoc)?.seoDescription,
      ogImage: (d.seo as AnyDoc)?.ogImage,
      canonicalUrl: (d.seo as AnyDoc)?.canonicalUrl,
      noIndex: (d.seo as AnyDoc)?.noIndex,
      // Expiry-aware — never a stale "developer-pro" left over after
      // featuredUntil has passed. Powers the homepage's real "Developer
      // Spotlight" chip (home-client.tsx checks getPackage(plan)
      // .developerSpotlight) — added 2026-09-24.
      plan: effectivePlanTier(d.plan, d.featuredUntil),
    }
    const { error } = await supabaseAdmin
      .from('developers')
      .upsert({ slug: d.slug, name: d.name, location: d.location ?? '', data: developer }, { onConflict: 'slug' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncDeveloperDeleteToSupabase = slugDeleteHook('developers')

// Payload date fields store a full ISO datetime ("2026-09-10T00:00:00.000Z")
// but the live homepage's active-window check (src/lib/hero-ad-store.ts)
// compares against a plain "YYYY-MM-DD" string — left as a full datetime,
// a placement starting "today" would lexicographically compare as later
// than today's plain date and incorrectly read as not-yet-started.
function toDateOnly(value: unknown): string | undefined {
  return typeof value === 'string' ? value.slice(0, 10) : undefined
}

const HERO_SLIDE_STATUS_TO_LEGACY: Record<string, string> = {
  pending: 'pending',
  active: 'approved',
  rejected: 'rejected',
  archived: 'archived',
}

export const syncHeroSlideToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `hero slide ${d.id}`, async () => {
    const [advertiser, project] = await Promise.all([
      resolveSlugName(req, 'developers', d.advertiser),
      resolveSlugName(req, 'projects', d.project),
    ])

    let priceLkr: number | null = null
    const paymentId = relId(d.payment)
    if (paymentId) {
      const payment = await req.payload
        .findByID({ collection: 'payments', id: paymentId, depth: 0, overrideAccess: true, req })
        .catch(() => null)
      if (payment && typeof (payment as unknown as AnyDoc).amount === 'number') priceLkr = (payment as unknown as AnyDoc).amount as number
    }

    // Weight the rotation by the ADVERTISER'S CURRENT plan, not whatever
    // tier was active when this slide was first created — a developer who
    // downgrades (or a manually-created slide with no linked developer)
    // should immediately stop crowding out higher tiers, without needing
    // this slide re-saved.
    const advertiserId = relId(d.advertiser)
    let planWeight = 1
    if (advertiserId) {
      const developer = await req.payload
        .findByID({ collection: 'developers', id: advertiserId, depth: 0, overrideAccess: true, req })
        .catch(() => null)
      if (developer) planWeight = planRotationWeight((developer as unknown as AnyDoc).plan as string)
    }

    const heroAd: AnyDoc = {
      id: `payload-${d.id}`,
      developerSlug: advertiser.slug,
      developerName: advertiser.name,
      projectSlug: project.slug,
      image: d.image,
      headline: d.headline,
      linkUrl: d.link,
      startDate: toDateOnly(d.start_date),
      endDate: toDateOnly(d.end_date),
      status: HERO_SLIDE_STATUS_TO_LEGACY[d.status as string] ?? 'pending',
      order: d.display_order ?? 0,
      priceLkr,
      planWeight,
      submittedAt: d.createdAt,
      reviewedAt: d.status !== 'pending' ? d.updatedAt : undefined,
      reviewNote: d.review_note || undefined,
    }

    const row = {
      id: heroAd.id,
      developer_slug: heroAd.developerSlug ?? null,
      project_slug: heroAd.projectSlug ?? null,
      status: heroAd.status,
      order: heroAd.order,
      data: heroAd,
    }
    const { error } = await supabaseAdmin.from('hero_ads').upsert(row, { onConflict: 'id' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncHeroSlideDeleteToSupabase: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `delete hero slide ${d.id}`, async () => {
    const { error } = await supabaseAdmin.from('hero_ads').delete().eq('id', `payload-${d.id}`)
    if (error) throw new Error(error.message)
  })
  return doc
}

// Reviewer email is intentionally never synced here — it stays in Payload
// only (moderation contact info), keeping the public-facing mirror down to
// exactly what the developer profile page needs to display.
export const syncReviewToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `review ${d.id}`, async () => {
    // Developer reviews point at `developer`; every other profile type uses
    // the polymorphic `company` relationship ({ relationTo, value }).
    const entityType = (d.entity_type as string) || 'developer'
    const companyRef = (d.company ?? null) as { relationTo?: string; value?: unknown } | null
    const [developer, company, project] = await Promise.all([
      resolveSlugName(req, 'developers', d.developer),
      entityType !== 'developer' && companyRef?.relationTo ? resolveSlugName(req, companyRef.relationTo, companyRef.value) : Promise.resolve({} as { slug?: string }),
      resolveSlugName(req, 'projects', d.project),
    ])
    const entitySlug = entityType === 'developer' ? developer.slug : company.slug
    if (!entitySlug) return

    const review: AnyDoc = {
      id: `payload-${d.id}`,
      entityType,
      entitySlug,
      developerSlug: developer.slug,
      projectSlug: project.slug,
      rating: d.rating,
      comment: d.comment,
      reviewerName: d.reviewer_name,
      status: d.status,
      createdAt: d.createdAt,
    }

    const row = {
      id: review.id,
      developer_slug: review.developerSlug ?? null,
      entity_type: entityType,
      entity_slug: entitySlug,
      project_slug: review.projectSlug ?? null,
      status: review.status,
      data: review,
    }
    const { error } = await supabaseAdmin.from('reviews').upsert(row, { onConflict: 'id' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncReviewDeleteToSupabase: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `delete review ${d.id}`, async () => {
    const { error } = await supabaseAdmin.from('reviews').delete().eq('id', `payload-${d.id}`)
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncNeighborhoodToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `neighborhood ${d.slug}`, async () => {
    const neighborhood: AnyDoc = {
      slug: d.slug,
      name: d.name,
      isPublished: d.isPublished,
      city: d.city,
      province: d.province,
      population: d.population,
      district: d.district,
      approxLocation: d.approxLocation,
      nearbyAreas: d.nearbyAreas,
      latitude: d.latitude,
      longitude: d.longitude,
      mapRadiusKm: d.mapRadiusKm,
      sources: d.sources,
      faqs: d.faqs,
      description: d.description,
      sourceUrl: d.sourceUrl,
      heroImage: d.heroImage,
      heroImageCredit: d.heroImageCredit,
      heroImageSourceUrl: d.heroImageSourceUrl,
      gallery: d.gallery,
      highlights: d.highlights,
      nearby: d.nearby,
      seoTitle: (d.seo as AnyDoc)?.seoTitle,
      seoDescription: (d.seo as AnyDoc)?.seoDescription,
      ogImage: (d.seo as AnyDoc)?.ogImage,
      canonicalUrl: (d.seo as AnyDoc)?.canonicalUrl,
      noIndex: (d.seo as AnyDoc)?.noIndex,
    }
    const { error } = await supabaseAdmin
      .from('neighborhoods')
      .upsert({ slug: d.slug, name: d.name, city: d.city, province: d.province, data: neighborhood }, { onConflict: 'slug' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncNeighborhoodDeleteToSupabase = slugDeleteHook('neighborhoods')

export const syncConstructionCompanyToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `construction company ${d.slug}`, async () => {
    const company: AnyDoc = {
      slug: d.slug,
      name: d.name,
      logo: d.logo,
      description: d.description,
      location: d.location ?? '',
      website: d.website,
      categories: ['general'],
      email: d.contact_email,
      phone: d.contact_phone,
      services: d.services,
      isDesignBuild: Boolean(d.isDesignBuild),
      establishedYear: d.establishedYear,
      yearsInBusiness: d.yearsInBusiness,
      activeProjects: d.activeProjects,
      completedProjects: d.completedProjects,
      officeHours: d.officeHours,
      awards: d.awards,
      pressMentions: d.pressMentions,
      socialLinks: d.socialLinks,
    }
    const { error } = await supabaseAdmin
      .from('construction_companies')
      .upsert({ slug: d.slug, name: d.name, location: d.location ?? '', data: company }, { onConflict: 'slug' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncConstructionCompanyDeleteToSupabase = slugDeleteHook('construction_companies')

function companyProfileSyncHook(table: string): CollectionAfterChangeHook {
  return async ({ doc, req }) => {
    const d = doc as AnyDoc
    await safeSync(req, `${table} ${d.slug}`, async () => {
      const profile: AnyDoc = {
        slug: d.slug,
        name: d.name,
        logo: d.logo,
        description: d.description,
        location: d.location ?? '',
        website: d.website,
        email: d.contact_email,
        phone: d.contact_phone,
        services: d.services,
        portfolioLink: d.portfolio_link,
        establishedYear: d.establishedYear,
        yearsInBusiness: d.yearsInBusiness,
        activeProjects: d.activeProjects,
        completedProjects: d.completedProjects,
        officeHours: d.officeHours,
        awards: d.awards,
        pressMentions: d.pressMentions,
        socialLinks: d.socialLinks,
      }
      const { error } = await supabaseAdmin.from(table).upsert({ slug: d.slug, name: d.name, location: d.location ?? '', data: profile }, { onConflict: 'slug' })
      if (error) throw new Error(error.message)
    })
    return doc
  }
}

export const syncMarketingCompanyToSupabase = companyProfileSyncHook('marketing_companies')
export const syncSalesCompanyToSupabase = companyProfileSyncHook('sales_companies')
export const syncArchitectToSupabase = companyProfileSyncHook('architects')
export const syncInteriorDesignerToSupabase = companyProfileSyncHook('interior_designers')

export const syncMarketingCompanyDeleteToSupabase = slugDeleteHook('marketing_companies')
export const syncSalesCompanyDeleteToSupabase = slugDeleteHook('sales_companies')
export const syncArchitectDeleteToSupabase = slugDeleteHook('architects')
export const syncInteriorDesignerDeleteToSupabase = slugDeleteHook('interior_designers')

// Polymorphic relationship (relationTo: ['developers', 'construction-companies'])
// -> its slug, whichever collection it actually points at. Unpopulated
// shape is { relationTo, value: id }; populated (depth > 0) has value as
// the full doc.
async function resolvePolymorphicSlug(req: PayloadRequest, value: unknown): Promise<string | undefined> {
  if (!value || typeof value !== 'object') return undefined
  const v = value as { relationTo?: string; value?: unknown }
  if (!v.relationTo || v.value === undefined) return undefined
  const resolved = await resolveSlugName(req, v.relationTo, v.value)
  return resolved.slug
}

export const syncLandToSupabase: CollectionAfterChangeHook = async ({ doc, req }) => {
  const d = doc as AnyDoc
  await safeSync(req, `land ${d.slug}`, async () => {
    const sellerSlug = await resolvePolymorphicSlug(req, d.seller)
    const seo = (d.seo as AnyDoc) ?? {}

    const land: AnyDoc = {
      ...d,
      sellerSlug,
      district: resolveOther(d.district, d.district_other) ?? '',
      city: resolveOther(d.city, d.city_other) ?? '',
      province: resolveOther(d.province, d.province_other) ?? '',
      electricity: resolveOther(d.electricity, d.electricity_other),
      roadAccess: resolveOther(d.roadAccess, d.roadAccess_other),
      unitFeatures: resolveUnitFeatures(d.unitFeatures),
      isFeatured: Boolean(d.isFeatured),
      isTrending: Boolean(d.isTrending),
      seoTitle: seo.seoTitle,
      seoDescription: seo.seoDescription,
      ogImage: seo.ogImage,
      canonicalUrl: seo.canonicalUrl,
      noIndex: seo.noIndex,
    }

    const row = {
      slug: d.slug,
      title: land.title,
      seller_type: land.sellerType,
      seller_slug: sellerSlug ?? null,
      seller_name: land.sellerName,
      status: land.status,
      price_lkr: land.priceLkr,
      district: land.district,
      city: land.city,
      province: land.province,
      is_featured: Boolean(land.isFeatured),
      data: land,
    }
    const { error } = await supabaseAdmin.from('lands').upsert(row, { onConflict: 'slug' })
    if (error) throw new Error(error.message)
  })
  return doc
}

export const syncLandDeleteToSupabase = slugDeleteHook('lands')

export const syncLeadToSupabase: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  // The live inquiry form (src/app/(frontend)/api/leads/route.ts) writes to
  // Supabase directly *and* mirrors the lead into this Payload collection
  // (so builders can manage lead status in /cms) — it sets this
  // context flag on that mirrored create so this hook doesn't also insert a
  // second, duplicate Supabase row for the same submission.
  if (req.context?.skipSupabaseSync) return doc
  const d = doc as AnyDoc
  await safeSync(req, `lead ${d.id}`, async () => {
    const project = await resolveSlugName(req, 'projects', d.project)
    const developer = project.slug ? await resolveSlugName(req, 'developers', (await req.payload.findByID({ collection: 'projects', id: relId(d.project) as string | number, depth: 0, overrideAccess: true, req })).developer) : {}
    if (!project.slug || !developer.slug) return
    const { id: supabaseLeadId } = await insertLead({
      name: d.name as string,
      email: (d.email as string) ?? '',
      phone: (d.phone as string) ?? '',
      preferredContactMethod: 'Email',
      message: (d.message as string) ?? '',
      projectSlug: project.slug,
      developerSlug: developer.slug,
      floorPlan: typeof d.floor_plan === 'string' ? d.floor_plan : undefined,
      source: d.source === 'brochure_request' ? 'brochure_request' : 'request_info',
    })
    // Remember the mirrored row so pipeline status changes reach the
    // buyer's copy (hooks/lead-hooks.ts syncLeadStatusToSupabase).
    await req.payload.update({
      collection: 'leads',
      id: d.id as string | number,
      data: { supabase_lead_id: supabaseLeadId },
      overrideAccess: true,
      context: { skipLeadHooks: true, skipSupabaseSync: true },
      req,
    })
  })
  return doc
}
