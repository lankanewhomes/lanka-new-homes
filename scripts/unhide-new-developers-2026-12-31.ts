/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-31, about the "New projects to check" page: "anything with this make it publish
// New profile, hidden until you publish". Un-hides the 14 developer profiles that page tags as new.
// Their draft projects stay drafts. Run: $env:NODE_ENV="production"; npx tsx scripts/unhide-new-developers-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const SLUGS = [
  '93-fife-residencies', 'avic-international-hotels-lanka', 'belluna-lanka', 'blue-hills-residencies', 'jag-group',
  'millennium-housing-developers', 'modern-housing', 'oak-developers', 'peak-engineering', 'serenia-limited',
  'sirilak-trading-development', 'south-beach-weligama-properties', 'trillium-group', 'welcomhotels-lanka',
]
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const r: any = await payload.find({ collection: 'developers', where: { slug: { in: SLUGS } }, depth: 0, limit: 100, pagination: false, overrideAccess: true })
for (const s of SLUGS) if (!r.docs.some((d: any) => d.slug === s)) console.log('NOT FOUND', s)
for (const d of r.docs) {
  console.log(`${d.slug} id ${d.id} hidden=${d.hide_from_site}`)
  if (apply && d.hide_from_site) { await payload.update({ collection: 'developers', id: d.id, data: { hide_from_site: false } as any, overrideAccess: true }); console.log('  -> shown') }
}
process.exit(0)
