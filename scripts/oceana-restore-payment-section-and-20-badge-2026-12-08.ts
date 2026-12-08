/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-08: "On the badge put 20% Down payment. On the section keep it how it was. So if you made change put it back."
// Oceana (15): the payment plan badge becomes the new "20% Down Payment" option; the payment section goes back to what the developer's site had
// before today (plan lines, paymentPlan text, deposit structure, description sentence, 10 floor-plan deposit lines, empty down payment field).
// Anything else added today (to-do wording) is left; the to-do is re-opened with a note.
//   NODE_ENV=production npx tsx scripts/oceana-restore-payment-section-and-20-badge-2026-12-08.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { sql } = await import('drizzle-orm')
const payload = await getPayload({ config: cfg })
const BADGE = '20% Down Payment'
const db: any = (payload.db as any).drizzle
const found = await db.execute(sql`select t.typname, e.enumlabel from pg_type t join pg_enum e on e.enumtypid=t.oid join pg_namespace n on n.oid=t.typnamespace where n.nspname='payload' and t.typname like 'enum_projects_payment_plan_badge%'`)
const rows: any[] = found.rows ?? found
const typname = rows[0]?.typname
if (!typname) throw new Error('payment plan badge enum not found')
const enumThere = rows.some((r) => r.enumlabel === BADGE)
console.log(`enum ${typname}:`, enumThere ? 'has the value' : 'missing' + (apply ? ' -> adding' : ' (would add)'))
if (!enumThere && apply) await db.execute(sql.raw(`alter type payload.${typname} add value if not exists '${BADGE}'`))

const p: any = await payload.findByID({ collection: 'projects', id: 15, depth: 0, overrideAccess: true })
if (p.slug !== 'oceana-wadduwa') throw new Error('unexpected project ' + p.slug)
const BANKS = 'Sampath Bank, HNB, NDB, NSB, Union Bank, Seylan Bank, DFCC Bank'
const data: Record<string, any> = {}
const log: string[] = []
const set = (k: string, v: any) => { if (JSON.stringify(p[k]) !== JSON.stringify(v)) { data[k] = v; log.push(k) } }
set('paymentPlanBadge', BADGE)
set('downPayment', '')
set('paymentPlanItems', ['Rs. 1,000,000 reservation payment', '30% down payment within 2 months', '60% in interest-free installments (18–24 months)', '10% due at handover', 'Bank loan option for the remaining 70%'])
set('paymentPlan', `Reserve with Rs. 1,000,000. Pay 30% of the property value within 2 months, then the remaining 60% in equal interest-free installments until handover (18 months for villas, 24 months for apartments), with 10% due at handover — or finance the remaining 70% through a bank loan (${BANKS}).`)
set('depositPaymentStructure', 'Reserve with a payment of Rs. 1,000,000 (LKR 1 million). Then 30% of the property value within 2 months; the remaining 60% in equal interest-free installments until handover (18 months for villas, 24 months for apartments) and 10% at handover — or 30% down and the remaining 70% through a bank loan.')
const newSentence = 'then pay 20% of the property value as a down payment, with the remaining balance payable through easy instalment plans or financed through a bank loan.'
const oldSentence = 'then pay 30% of the property value within 2 months, with the remaining balance payable interest-free in installments (18 months for villas, 24 months for apartments) or financed through a bank loan.'
if (String(p.description).includes(newSentence)) { data.description = String(p.description).replace(newSentence, oldSentence); log.push('description') }
let fp = 0
const plans = (p.floorPlans ?? []).map((r: any) => (r.deposit === 'Rs. 1,000,000 reservation; 20% down payment' ? (fp++, { ...r, deposit: 'Rs. 1,000,000 reservation; 30% down payment within 2 months' }) : r))
if (fp) { data.floorPlans = plans; log.push(`${fp} floor plan deposits`) }
console.log('#15 Oceana ->', log.join(' | ') || 'nothing to change')
if (apply && Object.keys(data).length) {
  await payload.update({ collection: 'projects', id: 15, data: data as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id: 15, depth: 0, overrideAccess: true })
  console.log(`   saved. badge "${a.paymentPlanBadge}" | down payment "${a.downPayment ?? ''}" | plan lines ${a.paymentPlanItems?.length} | "20%" in section: ${JSON.stringify([a.paymentPlan, a.paymentPlanItems, a.depositPaymentStructure, a.floorPlans?.map((f: any) => f.deposit)]).includes('20%')}`)
}
const t: any = await payload.find({ collection: 'listing-todos', where: { and: [{ project: { equals: 15 } }, { title: { equals: 'Oceana: 20% down payment advert vs the 30% plan' } }] }, limit: 1, depth: 0, overrideAccess: true })
const todo = t.docs[0]
console.log('to-do:', todo ? (apply ? 're-opening with note' : 'would re-open') : 'not found')
if (apply && todo) await payload.update({ collection: 'listing-todos', id: todo.id, data: { done: false, actionTaken: 'Owner 2026-12-08: badge shows "20% Down Payment"; the payment plan section was put back to the developer-site plan (30% within 2 months, 60% instalments, 10% at handover). Ask Home Lands which plan stands.' } as never, overrideAccess: true })
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
