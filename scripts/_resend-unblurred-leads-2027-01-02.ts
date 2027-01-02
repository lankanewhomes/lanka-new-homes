/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2027-01-02: "send it without the blur now". Finds leads whose developer alert went out blurred (locked) after the 1 Jan New Year
// leads email (sent ~17:57 UTC with every lead in full), and with --send emails those developers again, unblurred (buyer not emailed again).
//   LEAD_ALERTS_LIVE=true NODE_ENV=production npx tsx scripts/_resend-unblurred-leads-2027-01-02.ts [--send]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'

loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const since = '2027-01-01T17:00:00Z'
const res = await payload.find({ collection: 'leads', where: { createdAt: { greater_than: since } }, limit: 500, depth: 1, overrideAccess: true, sort: 'createdAt' })
console.log('leads since', since, res.docs.length)
const locked = res.docs.filter((l: any) => String(l.alert_summary ?? '').includes('locked'))
for (const l of res.docs as any[]) console.log(l.id, l.createdAt, l.project?.slug ?? l.project?.title ?? '-', '|', l.alert_summary ?? '(no alert)')
console.log('blurred:', locked.map((l: any) => l.id).join(', ') || 'none')
if (!process.argv.includes('--send')) process.exit(0)
const { sendLeadAlerts } = await import('../src/lib/lead-alerts')
for (const l of locked) {
  const full = await payload.findByID({ collection: 'leads', id: l.id, depth: 0, overrideAccess: true })
  const outcome = await sendLeadAlerts(payload, full as any, { skipBuyer: true })
  console.log('resent', l.id, JSON.stringify(outcome))
}
process.exit(0)
