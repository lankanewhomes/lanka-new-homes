/* eslint-disable @typescript-eslint/no-explicit-any -- one-off read-only script */
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const docs = (await payload.find({ collection: 'projects' as never, where: { isPublished: { equals: true } }, limit: 1000, depth: 0, overrideAccess: true })).docs as any[]
const norm = (s: any) => String(s ?? '').trim().toLowerCase()
for (const x of docs) {
  const badge = x.availabilityBadge ?? x.availabilityBadge_other
  const so = norm(x.status) === 'sold out'
  const plans = x.floorPlans ?? []
  const allSold = plans.length > 0 && plans.every((p: any) => norm(p.availability) === 'sold out')
  const flags: string[] = []
  if (badge && norm(badge) === norm(x.status)) flags.push('badge = status')
  if (so && norm(badge) === 'sold out') flags.push('two Sold Out (status + badge)')
  if (badge && norm(badge) === 'sold out' && !so) flags.push('badge only')
  if (allSold && !so) flags.push('all plans sold, status not Sold Out')
  if (so && plans.some((p: any) => norm(p.availability) !== 'sold out')) flags.push('Sold Out status, some plans Available')
  if (flags.length) console.log(String(x.id).padEnd(4), x.slug.padEnd(48), '| status', x.status, '| badge', badge ?? '-', '| plans', plans.length, '|', flags.join('; '))
}
console.log('checked', docs.length)
process.exit(0)
