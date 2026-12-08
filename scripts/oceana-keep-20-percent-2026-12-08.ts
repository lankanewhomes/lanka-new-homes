/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-08: "Keep 20%" (answer to the Oceana 20% advert vs older 30% plan question, to-do #551).
// Oceana (15): the Home Lands advert's 20% down payment replaces the older "30% down payment within 2 months" plan.
// The older 60% instalments / 10% at handover / 70% bank-loan figures were worked out from the 30% down payment and no longer add up,
// so they are dropped rather than guessed. Reservation Rs 1,000,000 and the bank list stay. Badge and unit prices are left alone.
//   NODE_ENV=production npx tsx scripts/oceana-keep-20-percent-2026-12-08.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 15, depth: 0, overrideAccess: true })
if (p.slug !== 'oceana-wadduwa') throw new Error('unexpected project ' + p.slug)

const ADVERT = 'Pay just 20% as a down payment and move into your home, then pay through easy instalment plans (developer advert, December 2026)'
const BANKS = 'Sampath Bank, HNB, NDB, NSB, Union Bank, Seylan Bank, DFCC Bank'
const data: Record<string, any> = {}
const log: string[] = []

const plan = ['Rs. 1,000,000 reservation payment', '20% down payment, then easy instalment plans', ADVERT, 'Bank loan option for the remaining balance']
if (JSON.stringify(plan) !== JSON.stringify(p.paymentPlanItems)) { data.paymentPlanItems = plan; log.push('payment plan lines') }

const pp = `Reserve with Rs. 1,000,000. Pay 20% of the property value as a down payment, then pay the rest through easy instalment plans, or finance the balance through a bank loan (${BANKS}).`
if (p.paymentPlan !== pp) { data.paymentPlan = pp; log.push('paymentPlan text') }

const dps = 'Reserve with a payment of Rs. 1,000,000 (LKR 1 million). Then pay 20% of the property value as a down payment, followed by easy instalment plans, or finance the balance through a bank loan.'
if (p.depositPaymentStructure !== dps) { data.depositPaymentStructure = dps; log.push('depositPaymentStructure') }

const oldSentence = 'then pay 30% of the property value within 2 months, with the remaining balance payable interest-free in installments (18 months for villas, 24 months for apartments) or financed through a bank loan.'
const newSentence = 'then pay 20% of the property value as a down payment, with the remaining balance payable through easy instalment plans or financed through a bank loan.'
if (String(p.description).includes(oldSentence)) { data.description = String(p.description).replace(oldSentence, newSentence); log.push('description sentence') }
else if (String(p.description).includes('30%')) log.push('WARNING: description still has 30% (sentence not matched)')

let fp = 0
const plans = (p.floorPlans ?? []).map((r: any) => {
  if (r.deposit === 'Rs. 1,000,000 reservation; 30% down payment within 2 months') { fp++; return { ...r, deposit: 'Rs. 1,000,000 reservation; 20% down payment' } }
  return r
})
if (fp) { data.floorPlans = plans; log.push(`${fp} floor plan deposit lines`) }

console.log('#15 Oceana ->', log.join(' | ') || 'nothing to change')
if (apply && Object.keys(data).length) {
  await payload.update({ collection: 'projects', id: 15, data: data as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id: 15, depth: 0, overrideAccess: true })
  const left = JSON.stringify(a).match(/30\s?%/g)?.length ?? 0
  console.log(`   saved. down payment "${a.downPayment}" | "30%" left anywhere: ${left} | floor plans ${a.floorPlans?.length} | price ${a.startingPriceLkr}`)
}
const t: any = await payload.find({ collection: 'listing-todos', where: { and: [{ project: { equals: 15 } }, { title: { equals: 'Oceana: 20% down payment advert vs the 30% plan' } }] }, limit: 1, depth: 0, overrideAccess: true })
const todo = t.docs[0]
console.log('to-do:', todo ? (todo.done ? 'already done' : apply ? 'marking done' : 'would mark done') : 'not found')
if (apply && todo && !todo.done) await payload.update({ collection: 'listing-todos', id: todo.id, data: { done: true, actionTaken: 'Owner said "Keep 20%" on 2026-12-08. The older 30% plan, 60% instalments, 10% at handover and 70% bank-loan lines were replaced with the 20% advert wording. Badge "Interest-Free Installments" left as is: ask Home Lands whether the instalments are still interest-free.' } as never, overrideAccess: true })
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
