// Prints the developer weekly report numbers as a table, without sending anything (owner, 2026-11-29: "show me in table the view for
// the week to send it to developers"). Same numbers the Sunday email uses (src/lib/developer-weekly-report.ts): views and enquiries per
// developer for the 7 full UTC days before the run, the previous week for comparison, who passes the sending rule, and who already got it.
//   npx tsx scripts/developer-weekly-report-preview.ts                 this week
//   NOW=2026-11-22 npx tsx scripts/developer-weekly-report-preview.ts  as if run on that day
//   ALL=1 ...                                                          include developers with no views and no enquiries this week
//   OUT=<folder> ...                                                   also save each developer's email as <slug>.html (owner, 2026-11-29: "create me the email for it")
//   SEND=remaining ... [--apply]                                       send this week's report to the developers with activity who have not had it yet, enquiry rule or not;
//                                                                      without --apply it only lists them. Only after the owner approved.
//   PREVIEW=<developer slug> ...                                       email that developer's report to the owner's Gmail only, subject marked [PREVIEW] (owner, 2026-11-29: "let me see a preview")
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
process.env.NEXT_PUBLIC_SITE_URL = 'https://www.lankanewhomes.com'
process.env.NEXT_PUBLIC_SERVER_URL = 'https://www.lankanewhomes.com'

const { getPayload } = await import('payload')
const payload = await getPayload({ config: (await import('../payload.config')).default })
const { buildDeveloperWeeklyReports, MIN_ENQUIRIES_TO_SEND } = await import('../src/lib/developer-weekly-report')
const { weeklyReportRange } = await import('../src/lib/developer-weekly-report-email')

const now = process.env.NOW ? new Date(`${process.env.NOW}T06:00:00Z`) : new Date()
const reports = await buildDeveloperWeeklyReports(payload, now)
const range = reports[0] ? weeklyReportRange(reports[0].input) : ''
// Reports already sent for this week (the Sunday cron logs every email it sends).
const log = await payload.find({ collection: 'email-log' as never, where: { and: [{ subject: { contains: 'Your week on LankaNewHomes' } }, ...(range ? [{ subject: { contains: range } }] : [])] } as never, limit: 500, depth: 0, overrideAccess: true })
const sentTo = new Set((log.docs as unknown as { toEmail?: string }[]).map((d) => (d.toEmail ?? '').toLowerCase()))

const diff = (a: number, b: number) => (a === b ? '0' : a > b ? `+${a - b}` : `${a - b}`)
const rows = reports
  .filter((r) => process.env.ALL || r.input.views || r.input.enquiries || r.input.featured.length)
  .map((r) => ({
    developer: r.input.developerName,
    views: r.input.views,
    vsLastWeek: diff(r.input.views, r.input.previousViews),
    enquiries: r.input.enquiries,
    waiting: r.input.waitingForReply,
    listings: r.input.listings.length,
    featured: r.input.featured.length ? 'yes' : '',
    verified: r.input.verified ? 'yes' : '',
    email: r.to ? 'yes' : 'none',
    sends: r.qualifies ? (r.to ? 'yes' : 'no address') : `no (fewer than ${MIN_ENQUIRIES_TO_SEND} enquiry)`,
    alreadySent: r.to && sentTo.has(r.to.toLowerCase()) ? 'yes' : '',
  }))

console.log(`Week: ${range} (7 full UTC days before ${now.toISOString().slice(0, 10)})`)
console.log(`Developers with activity: ${rows.length} of ${reports.length} with a report; total views ${rows.reduce((s, r) => s + r.views, 0)}, total enquiries ${rows.reduce((s, r) => s + r.enquiries, 0)}; already sent this week: ${sentTo.size}`)
console.log('')
console.log('| Developer | Views | vs last week | Enquiries | Waiting for reply | Listings seen | Featured | Verified | Email on file | Gets the report | Already sent |')
console.log('|---|---|---|---|---|---|---|---|---|---|---|')
for (const r of rows) console.log(`| ${r.developer} | ${r.views} | ${r.vsLastWeek} | ${r.enquiries} | ${r.waiting} | ${r.listings} | ${r.featured} | ${r.verified} | ${r.email} | ${r.sends} | ${r.alreadySent} |`)

const active = reports.filter((r) => process.env.ALL || r.input.views || r.input.enquiries || r.input.featured.length)
const { renderDeveloperWeeklyReportHTML } = await import('../src/lib/developer-weekly-report-email')

if (process.env.OUT) {
  const fs = await import('node:fs')
  fs.mkdirSync(process.env.OUT, { recursive: true })
  console.log('')
  console.log('| Developer | File | Subject |')
  console.log('|---|---|---|')
  for (const r of active) {
    fs.writeFileSync(path.join(process.env.OUT, `${r.slug}.html`), renderDeveloperWeeklyReportHTML(r.input))
    console.log(`| ${r.input.developerName} | ${r.slug}.html | ${r.subject} |`)
  }
  console.log(`Saved ${active.length} emails to ${process.env.OUT}`)
}

if (process.env.PREVIEW) {
  const r = reports.find((x) => x.slug === process.env.PREVIEW)
  if (!r) { console.log(`No report for developer slug "${process.env.PREVIEW}" this week.`); process.exit(1) }
  const { sendMail } = await import('../src/lib/mailer')
  const OWNER = 'lankanewhomes@gmail.com'
  await sendMail({ to: OWNER, from: 'developers@lankanewhomes.com', replyTo: 'developers@lankanewhomes.com', subject: `[PREVIEW] ${r.subject}`, html: renderDeveloperWeeklyReportHTML(r.input) })
  console.log(`Preview of ${r.input.developerName}'s report sent to ${OWNER} only.`)
}

if (process.env.SEND === 'remaining') {
  const apply = process.argv.includes('--apply')
  const targets = active.filter((r) => r.to && !sentTo.has(r.to.toLowerCase()))
  console.log('')
  console.log(`${apply ? 'Sending' : 'Would send'} this week's report to ${targets.length} developers who have not had it yet:`)
  const { sendMail } = await import('../src/lib/mailer')
  const FROM = 'developers@lankanewhomes.com'
  for (const r of targets) {
    if (!apply) { console.log(`  ${r.input.developerName}`); continue }
    try {
      await sendMail({ to: r.to as string, from: FROM, replyTo: FROM, subject: r.subject, html: renderDeveloperWeeklyReportHTML(r.input) })
      console.log(`  OK   ${r.input.developerName}`)
    } catch (error) {
      console.log(`  FAIL ${r.input.developerName}: ${error instanceof Error ? error.message : error}`)
    }
    await new Promise((res) => setTimeout(res, 800)) // stay under Resend's rate limit
  }
  if (!apply) console.log('Dry run: nothing sent. Add --apply after the owner approved.')
}
process.exit(0)
