/* eslint-disable @typescript-eslint/no-explicit-any */
// One email to Home Lands Skyline (owner, 2026-12-08: "create me a email to home lands. i want to mention whats info missing and registration,
// to see the leads. show me test a email. once i approve it"): register to see the leads + the details still missing per project.
//   npx tsx scripts/home-lands-register-and-details-2026-12-08.ts                 prints the subject + counts, sends nothing
//   OUT=<folder> npx tsx scripts/home-lands-register-and-details-2026-12-08.ts    also saves the HTML
//   TEST=1 npx tsx scripts/home-lands-register-and-details-2026-12-08.ts          sends a [TEST] copy to the owner's Gmail ONLY
//   npx tsx scripts/home-lands-register-and-details-2026-12-08.ts --apply         sends to Home Lands. ONLY after the owner approves.
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
process.env.NEXT_PUBLIC_SITE_URL = 'https://www.lankanewhomes.com'
process.env.NEXT_PUBLIC_SERVER_URL = 'https://www.lankanewhomes.com'

const OWNER = 'lankanewhomes@gmail.com'
const SITE = 'https://www.lankanewhomes.com'
const FROM = 'developers@lankanewhomes.com'

// Developer-answerable details only, written from the open rows of the listing to-do list (2026-12-08). Internal notes
// ("amenities not in our vocabulary", "images not used") are ours to fix, so they are left out.
const PROJECTS: { slug: string; name: string; items: string[] }[] = [
  { slug: 'bayfonte-marina', name: 'Bayfonte Marina Resort Apartments', items: ['Payment plan', 'Price per plan', 'Completion / handover date', 'Bathrooms and floors', 'Unit count (site and brochure differ)'] },
  { slug: 'greendale-retirement-cottages', name: 'Greendale Retirement Resort Cottages', items: ['Photos', 'Floor plans', 'Map location', 'Unit split and floors', 'Price per unit and availability'] },
  { slug: 'fedora-resort-apartments', name: 'Fedora Resort Apartments', items: ['WhatsApp number', 'Map location', 'Payment plan', 'Price and units available', 'Completion / handover date'] },
  { slug: 'greendale-retirement-apartments', name: 'Greendale Retirement Resort Apartments', items: ['Photos', 'Map location', 'Completion date', 'Bathrooms', 'Price and availability', 'Unit types and unit count'] },
  { slug: 'canterbury-lexus', name: 'Canterbury Lexus Golf Resort Apartments', items: ['Map location', 'Payment plan', 'Price per plan', 'Units available', 'Completion / handover date'] },
  { slug: 'nova-resort-apartments', name: 'Nova Resort Apartments', items: ['WhatsApp number', 'Map location', 'Payment plan', 'Price and units available', 'Construction stage / completion date'] },
  { slug: 'bayfonte-marina-villas', name: 'BayFonte Marina Villas', items: ['WhatsApp number', 'Map location', 'Payment plan', 'Price per plan and availability', 'Number of villas and construction stage'] },
  { slug: 'canterbury-crest', name: 'Canterbury Crest Resort Apartments', items: ['WhatsApp number', 'Map location', 'Payment plan', 'Price per plan and availability', 'Completion / handover date'] },
  { slug: 'serene-heights', name: 'Serene Heights Resort Apartments', items: ['WhatsApp number', 'Map location', 'Payment plan', 'Price and units available', 'Completion / handover date'] },
  { slug: 'cressida-resort-apartments', name: 'Cressida Resort Apartments', items: ['Photos', 'Map location', 'Price and availability', 'Construction stage and completion date', 'Mercedes-Benz offer terms and end date'] },
  { slug: 'canterbury-golf-villas', name: 'Canterbury Golf Villas', items: ['WhatsApp number', 'Payment plan', 'Price per plan and availability', 'Construction status', 'Parking'] },
  { slug: 'waterdale-residencies-colombo-07', name: 'Waterdale Residencies', items: ['WhatsApp number', 'Exact site address', 'Payment plan', 'Price and availability', 'Completion / handover date'] },
  { slug: 'central-park-boulevard-port-city-colombo', name: 'Central Park Boulevard', items: ['WhatsApp number', 'Payment plan', 'Completion / handover date', 'Unit mix and counts', 'Floor plans'] },
  { slug: 'pentara-residencies', name: 'Pentara Residencies', items: ['WhatsApp number', 'Exact site address', 'Payment plan', 'Price and units available', 'Completion / handover date'] },
  { slug: 'oceana-wadduwa', name: 'Oceana Wadduwa', items: ['Contact details', 'Map location', 'Floors and unit count', 'Starting price'] },
]

const { getPayload } = await import('payload')
const payload = await getPayload({ config: (await import('../payload.config')).default })
const { renderDeveloperMissingInfoHTML, developerMissingInfoSubject } = await import('../src/lib/developer-missing-info-email')
const { sendMail } = await import('../src/lib/mailer')

const dv = (await payload.find({ collection: 'developers' as never, where: { slug: { equals: 'home-lands-skyline' } } as never, limit: 1, depth: 0, overrideAccess: true })).docs[0] as any
if (!dv) throw new Error('Home Lands Skyline not found')
if (dv.user) throw new Error('Home Lands already has an account: this email is for developers who have not registered')
const leads = (await payload.find({ collection: 'leads' as never, where: { developer_name: { equals: dv.name } } as never, limit: 500, depth: 0, overrideAccess: true, sort: 'createdAt' })).docs as any[]
const waiting = leads.filter((l) => !l.first_response_at && (l.status ?? 'new') === 'new').length
const first = leads[0]?.createdAt ? new Date(leads[0].createdAt) : new Date()
const since = `${first.getUTCDate()} ${first.toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })}`
const utm = 'utm_source=developer-email&utm_medium=email&utm_campaign=register-and-details&utm_content=home-lands-skyline'
const info = {
  developerName: 'Home Lands Skyline',
  projects: PROJECTS,
  leads: { count: leads.length, waiting, since, registerEmail: dv.contact_email ?? null, registerUrl: `${SITE}/developers/register?${utm}`, loginUrl: `${SITE}/developers/login?${utm}` },
}
const subject = developerMissingInfoSubject(PROJECTS.length, info.leads)
const html = renderDeveloperMissingInfoHTML(info)
console.log({ to: dv.contact_email, subject, leads: leads.length, waiting, since, projects: PROJECTS.length })
if (process.env.OUT) {
  fs.mkdirSync(process.env.OUT, { recursive: true })
  fs.writeFileSync(path.join(process.env.OUT, 'home-lands-register-and-details.html'), html)
}
if (process.env.TEST) {
  const r = await sendMail({ to: OWNER, from: FROM, replyTo: FROM, subject: `[TEST] ${subject}`, html })
  console.log('TEST sent to', OWNER, 'id', r.id)
} else if (process.argv.includes('--apply')) {
  const r = await sendMail({ to: dv.contact_email, from: FROM, replyTo: FROM, subject, html })
  console.log('SENT to', dv.contact_email, 'id', r.id)
}
process.exit(0)
