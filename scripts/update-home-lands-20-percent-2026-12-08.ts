/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner request 2026-12-08: the Home Lands advert "1st time in Sri Lanka: PAY 20% and move in now, easy instalment payment plans available,
// WhatsApp 0710 299 444, buy an apartment or villa and win a brand-new Mercedes-Benz" (logos: Oceana Wadduwa, Cressida, Canterbury, Greendale).
// Owner: "update the WhatsApp number for these also 20% down payment" / "20%".
// Listings: Oceana Wadduwa 15, Canterbury Golf Villas 139 (the advert's villa photo), Cressida 140, Greendale Apartments 146 and Cottages 148.
// WhatsApp: the five listings already carry https://wa.me/94710299444 (checked 2026-12-08); it is set only if it differs. Phone numbers are left alone.
// Down payment: set to the advert's 20%. Existing lines are kept (add-only) EXCEPT on Cressida, where the owner's newer advert replaces the
// November one: "No down payment, just pay monthly" (down payment field, incentive, payment plan line, hot deal text) and the "0% Down Payment" badge.
// Oceana keeps its older "30% down payment within 2 months" plan line (from the developer's site); a to-do asks the owner which one stands.
//   NODE_ENV=production npx tsx scripts/update-home-lands-20-percent-2026-12-08.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WA = 'https://wa.me/94710299444'
const DOWN = '20% down payment, then easy instalment plans'
const PLAN_LINE = 'Pay just 20% as a down payment and move into your home, then pay through easy instalment plans (developer advert, December 2026)'
const OLD_CRESSIDA = { down: 'No down payment, just pay monthly', incentive: 'No down payment, just pay monthly', plan: 'No down payment: just pay monthly (developer advert, November 2026)' }
const TARGETS: [number, string][] = [[15, 'oceana-wadduwa'], [139, 'canterbury-golf-villas'], [140, 'cressida-resort-apartments'], [146, 'greendale-retirement-apartments'], [148, 'greendale-retirement-cottages']]

for (const [id, slug] of TARGETS) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error(`unexpected project ${id}: ${p.slug}`)
  const data: Record<string, any> = {}
  const log: string[] = []
  if (p.socialLinks?.whatsapp !== WA) { data.socialLinks = { ...(p.socialLinks ?? {}), whatsapp: WA }; log.push(`whatsapp ${p.socialLinks?.whatsapp ?? 'none'} -> ${WA}`) }
  if (p.downPayment !== DOWN) { data.downPayment = DOWN; log.push(`down payment "${p.downPayment ?? ''}" -> "${DOWN}"`) }
  let plan: string[] = [...(p.paymentPlanItems ?? [])]
  if (id === 140) plan = plan.filter((x) => x !== OLD_CRESSIDA.plan)
  if (!plan.includes(PLAN_LINE)) plan.push(PLAN_LINE)
  if (JSON.stringify(plan) !== JSON.stringify(p.paymentPlanItems ?? [])) { data.paymentPlanItems = plan; log.push('payment plan line') }
  if (id === 140) {
    const inc: string[] = (p.incentives ?? []).map((x: string) => (x === OLD_CRESSIDA.incentive ? DOWN[0].toUpperCase() + DOWN.slice(1) : x))
    if (JSON.stringify(inc) !== JSON.stringify(p.incentives ?? [])) { data.incentives = inc; log.push('incentive line') }
    if (p.paymentPlanBadge === '0% Down Payment') { data.paymentPlanBadge = 'Easy Installments'; log.push('badge "0% Down Payment" -> "Easy Installments"') }
    if (String(p.hotDeal?.description ?? '').includes('No down payment')) {
      data.hotDeal = { ...p.hotDeal, description: 'Buy an apartment to win a brand new Mercedes-Benz C-Class. Pay just 20% as a down payment, then pay through easy instalment plans. Terms and closing date are not stated in the developer advert.' }
      log.push('hot deal text')
    }
  } else if (!p.paymentPlanBadge) { data.paymentPlanBadge = 'Easy Installments'; log.push('badge Easy Installments') }
  console.log(`#${id} ${p.name} (published ${p.isPublished}) ->`, log.join(' | ') || 'nothing to change')
  if (apply && Object.keys(data).length) {
    await payload.update({ collection: 'projects', id, data: data as never, overrideAccess: true })
    const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
    console.log(`   saved: whatsapp ${a.socialLinks?.whatsapp} | down payment "${a.downPayment}" | badge ${a.paymentPlanBadge} | phone ${a.contact?.phone ?? a.contactPhone ?? '-'} (unchanged) | price ${a.startingPriceLkr}`)
  }
}

const notes: [number, string, string][] = [
  [15, 'Oceana: 20% down payment advert vs the 30% plan', 'The Home Lands advert (December 2026) says pay just 20% as a down payment and move in now. The listing also still carries the older line "30% down payment within 2 months" and the 10% at handover plan from the developer site. Ask Home Lands which plan stands and remove the other. Oceana is under construction, so "move in now" may not apply to it; the listing only repeats the 20% line.'],
  [146, 'Greendale Apartments: 20% advert and move-in', 'The Home Lands advert (December 2026) shows Greendale with a cottage photo and says pay 20% and move in now. These apartments are in the finishing stage, so move-in may only apply to the ready cottages (listing 148). Confirm with Home Lands which Greendale units the 20% applies to.'],
  [139, 'Canterbury Golf Villas: confirm the advert covers this listing', 'The advert shows a Canterbury logo with a villa photo; Canterbury Golf Villas (ready to move in) is the villa listing, so the 20% line was added here only. Confirm with Home Lands whether Canterbury Crest or Canterbury Lexus are also in the offer.'],
]
for (const [id, title, text] of notes) {
  const have: any = await payload.find({ collection: 'listing-todos', where: { and: [{ project: { equals: id } }, { title: { equals: title } }] }, limit: 1, depth: 0, overrideAccess: true })
  console.log(`to-do #${id}:`, have.docs.length ? 'already there' : apply ? 'adding' : 'would add')
  if (apply && !have.docs.length) await payload.create({ collection: 'listing-todos', data: { title, listingType: 'project', project: id, notes: text, sourceLinks: 'Home Lands advert shared by the owner, 2026-12-08' } as never, overrideAccess: true })
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
