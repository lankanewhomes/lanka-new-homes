/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-08: "Do it for all the listings from the image" (badge "20% Down Payment", payment section kept as it was; Oceana already done in 8456a115).
// Canterbury Golf Villas 139, Cressida 140, Greendale Apartments 146, Greendale Cottages 148:
//  - paymentPlanBadge -> "20% Down Payment"
//  - down payment field and payment plan lines put back to what they were before a70b4c15 (139/146/148: empty; Cressida: the November "No down payment" text).
// Cressida's Mercedes offer lines (incentive + hot deal text) stay on the 20% advert wording; they are the offer, not the payment section.
//   NODE_ENV=production npx tsx scripts/restore-home-lands-payment-sections-20-badge-2026-12-08.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const BADGE = '20% Down Payment'
const OLD_CRESSIDA_PLAN = 'No down payment: just pay monthly (developer advert, November 2026)'
const TARGETS: [number, string, string, string[]][] = [
  [139, 'canterbury-golf-villas', '', []],
  [140, 'cressida-resort-apartments', 'No down payment, just pay monthly', [OLD_CRESSIDA_PLAN]],
  [146, 'greendale-retirement-apartments', '', []],
  [148, 'greendale-retirement-cottages', '', []],
]
for (const [id, slug, down, items] of TARGETS) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error(`unexpected project ${id}: ${p.slug}`)
  const data: Record<string, any> = {}
  const log: string[] = []
  if (p.paymentPlanBadge !== BADGE) { data.paymentPlanBadge = BADGE; log.push(`badge "${p.paymentPlanBadge}" -> "${BADGE}"`) }
  if ((p.downPayment ?? '') !== down) { data.downPayment = down; log.push(`down payment -> "${down}"`) }
  if (JSON.stringify(p.paymentPlanItems ?? []) !== JSON.stringify(items)) { data.paymentPlanItems = items; log.push(`plan lines -> ${items.length}`) }
  console.log(`#${id} ${p.name} ->`, log.join(' | ') || 'nothing to change')
  if (apply && Object.keys(data).length) {
    await payload.update({ collection: 'projects', id, data: data as never, overrideAccess: true })
    const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
    console.log(`   saved: badge "${a.paymentPlanBadge}" | down payment "${a.downPayment ?? ''}" | plan lines ${a.paymentPlanItems?.length} | whatsapp ${a.socialLinks?.whatsapp}`)
  }
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
