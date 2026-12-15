import type { CollectionAfterChangeHook, PayloadRequest } from 'payload'
import { sql } from '@payloadcms/db-postgres/drizzle'
import { computeFinalScore } from './project-scoring'

function relatedId(value: unknown): string | number | undefined {
  if (value && typeof value === 'object' && 'id' in value) {
    return (value as { id: string | number }).id
  }
  return value as string | number | undefined
}

type CounterField = 'view_count' | 'save_count' | 'lead_count' | 'download_count' | 'phone_click_count' | 'whatsapp_click_count' | 'email_click_count'

const COUNTER_FIELD_BY_EVENT: Record<string, CounterField | undefined> = {
  view: 'view_count',
  save: 'save_count',
  lead_submitted: 'lead_count',
  hero_click: undefined, // logged, but no Project counter to bump
  brochure_download: 'download_count',
  phone_click: 'phone_click_count',
  whatsapp_click: 'whatsapp_click_count',
  email_click: 'email_click_count',
  map_pin_click: undefined, // logged for the analytics list, no Project counter
  compare_add: undefined,
  compare_remove: undefined,
  form_field_focus: undefined,
  blog_view: undefined,
  floor_plan_view: undefined,
}

// Direct SQL counter bump (owner 2026-12-15: "do it"). The old version used payload.update, and EVERY Payload save deletes and re-inserts every array table of the
// listing (gallery, floor plans, amenities, Key Features, nearby, videos...) in one transaction (proven by the array-delete logger). A cut-off view-counter save
// could therefore leave those lists empty. Now: one atomic `UPDATE ... SET col = col + 1 RETURNING ...` (no read-then-write race, no deadlock retry needed),
// then final_score is recomputed with the same formula as scoreProjectBeforeChange and written, and the public copy (public.projects.data) gets the same numbers.
// No array table is touched. Skips Payload hooks on purpose; the only hook that mattered here was the score, which is recomputed below.
async function bumpProjectCount(
  req: PayloadRequest,
  projectId: string | number | undefined,
  field: CounterField,
) {
  if (!projectId) return
  const id = Number(projectId)
  if (!Number.isFinite(id)) return
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- drizzle handle of the Postgres adapter
  const db = (req.payload.db as any).drizzle
  const col = sql.raw(`"${field}"`)
  const res = await db.execute(sql`
    UPDATE payload.projects SET ${col} = COALESCE(${col}, 0) + 1
    WHERE id = ${id}
    RETURNING slug, view_count, save_count, lead_count, paid_boost, "package", created_at, completeness_score`)
  const row = (res.rows ?? res)[0] as Record<string, unknown> | undefined
  if (!row) return
  const finalScore = computeFinalScore(
    {
      view_count: Number(row.view_count ?? 0),
      save_count: Number(row.save_count ?? 0),
      lead_count: Number(row.lead_count ?? 0),
      paid_boost: Number(row.paid_boost ?? 0),
      package: row.package,
      createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    },
    Number(row.completeness_score ?? 0),
  )
  await db.execute(sql`UPDATE payload.projects SET final_score = ${finalScore} WHERE id = ${id}`)
  // Public copy the site reads (written by syncProjectToSupabase on a full save); keep its counters and score in step.
  await db.execute(sql`
    UPDATE public.projects SET data = data || jsonb_build_object(
      'viewCount', ${Number(row.view_count ?? 0)}::numeric, 'saveCount', ${Number(row.save_count ?? 0)}::numeric,
      'leadCount', ${Number(row.lead_count ?? 0)}::numeric, 'finalScore', ${finalScore}::numeric)
    WHERE slug = ${String(row.slug)}`)
}

// Analytics is the single source of truth for these counters — see
// Analytics.ts. Creating an Analytics doc (directly via the API, or via the
// Leads/SavedListings hooks below) is the only thing that bumps them. A
// duplicate (repeat action, same session, within the dedup window) or
// bot-flagged event is still kept in the log for raw visibility, but never
// counted — see hooks/analytics-dedup.ts for how those flags get set.
export const recordAnalyticsEvent: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc
  if (doc.is_duplicate || doc.is_bot) return doc
  const field = COUNTER_FIELD_BY_EVENT[doc.event_type as string]
  if (field) await bumpProjectCount(req, relatedId(doc.project), field)
  return doc
}

// req.context.analyticsEnrichment lets the caller that created the parent
// doc (Lead, SavedListing) pass through request-derived metadata — session
// id, traffic source, geo, device — collected once at the HTTP route layer,
// without threading those fields through the Leads/SavedListings schemas
// themselves (they're an analytics concern, not part of the record).
type AnalyticsEnrichment = {
  session_id?: string
  traffic_source?: string
  referrer?: string
  city?: string
  region?: string
  device_type?: string
  is_bot?: boolean
}

async function logEvent(
  req: PayloadRequest,
  event_type: 'save' | 'lead_submitted',
  projectId: string | number | undefined,
  userId: string | number | null | undefined,
  landId?: string | number,
) {
  if (!projectId && !landId) return
  if (req.context?.skipAnalytics) return // inquiry sent from the owner's own browser — keep the lead, skip the analytics event
  const enrichment = (req.context?.analyticsEnrichment as AnalyticsEnrichment | undefined) ?? {}
  await req.payload.create({
    collection: 'analytics',
    // relatedId() returns string | number generically (it also covers
    // adapters/relations where that's meaningful) — this Postgres setup's
    // ids are always numeric, but narrowing the shared helper isn't worth
    // it here.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: { ...(projectId ? { project: projectId } : { land: landId }), event_type, user: userId ?? undefined, ...enrichment } as any,
    overrideAccess: true,
    req,
  })
}

// Fired from Leads/SavedListings on create so the corresponding Analytics
// event (and its counter bump) happens automatically — no dependency on the
// future frontend remembering to log it separately.
export const logLeadSubmitted: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation === 'create') await logEvent(req, 'lead_submitted', relatedId(doc.project), relatedId(doc.user), relatedId(doc.land))
  return doc
}

export const logSaveEvent: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation === 'create') await logEvent(req, 'save', relatedId(doc.project), relatedId(doc.user))
  return doc
}
