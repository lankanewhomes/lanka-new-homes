// The weekly newsletter from the command line (owner, 2026-11-29: "you need to send weekly emails newsletter ... once I approve it, you
// send it"). Dry-run by default: nothing is sent to subscribers without --apply. Reads .env.local from the repo folder.
//   npx tsx scripts/newsletter.ts preview            build this week's content from the live listings and print it; OUT=<folder> also saves newsletter.html. No database write.
//   npx tsx scripts/newsletter.ts draft              create or rebuild this week's draft row (what the Thursday cron does, without the owner notice)
//   npx tsx scripts/newsletter.ts test               send ONE copy of this week's draft to the owner's Gmail, marked [TEST COPY]
//   npx tsx scripts/newsletter.ts send               show who would get this week's newsletter; sends nothing
//   npx tsx scripts/newsletter.ts send --apply       the real send to every subscriber, only after the owner approved
//   npx tsx scripts/newsletter.ts skip               mark this week's draft skipped (owner said not to send it); nothing is sent
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const SITE = 'https://www.lankanewhomes.com'
process.env.NEXT_PUBLIC_SITE_URL = SITE
process.env.NEXT_PUBLIC_SERVER_URL = SITE

const [cmd = 'preview', ...rest] = process.argv.slice(2)
const apply = rest.includes('--apply')
// The real send: every other path treats a local run as a test and diverts to the test inbox (src/lib/lead-alerts.ts).
if (cmd === 'send' && apply) process.env.LEAD_ALERTS_LIVE = 'true'

const weekly = await import('../src/lib/newsletter-weekly')
const show = (c: { subject: string; intro: string; items: { title: string; text: string; href?: string }[] }) => {
  console.log(`Subject: ${c.subject}\nIntro:   ${c.intro}\nItems:   ${c.items.length}`)
  c.items.forEach((it, i) => console.log(`  ${i + 1}. ${it.title} | ${it.text} | ${it.href ?? ''}`))
}

if (cmd === 'preview') {
  const content = await weekly.buildWeeklyContent()
  show(content)
  console.log(`Counts: ${JSON.stringify(content.counts)}${content.empty ? ' (nothing new this week: fallback to recently updated listings)' : ''}`)
  if (process.env.OUT) {
    const { renderNewsletter } = await import('../src/lib/newsletter-email')
    const mail = await renderNewsletter({ ...content, email: 'sample.reader@example.com' })
    const file = path.join(process.env.OUT, 'newsletter.html')
    ;(await import('node:fs')).writeFileSync(file, mail.html)
    console.log(`Saved ${file}`)
  }
  process.exit(0)
}

const { getPayload } = await import('payload')
const payload = await getPayload({ config: (await import('../payload.config')).default })

if (cmd === 'draft') {
  const r = await weekly.prepareWeeklyIssue(payload)
  console.log(`Issue ${r.issue.id} (${weekly.weekLabel(new Date(r.issue.weekOf))}): ${r.action}, status ${r.issue.status}`)
  show({ subject: r.issue.subject, intro: r.issue.intro ?? '', items: weekly.issueItems(r.issue) })
} else if (cmd === 'test') {
  const issue = (await weekly.findWeeklyIssue(payload)) ?? (await weekly.prepareWeeklyIssue(payload)).issue
  const r = await weekly.sendNewsletterTest(payload, issue.id)
  console.log(`Test copy of issue ${issue.id} sent to ${r.to}: ${r.subject}`)
} else if (cmd === 'send') {
  const issue = await weekly.findWeeklyIssue(payload)
  if (!issue) { console.log('No draft for this week yet. Run `draft` first.'); process.exit(1) }
  const { loadSendableRecipients } = await import('../src/lib/subscribers')
  const recipients = await loadSendableRecipients(payload)
  console.log(`Issue ${issue.id} (${weekly.weekLabel(new Date(issue.weekOf))}), status ${issue.status}`)
  show({ subject: issue.subject, intro: issue.intro ?? '', items: weekly.issueItems(issue) })
  console.log(`Recipients (status subscribed): ${recipients.length}`)
  recipients.forEach((r) => console.log(`  ${r}`))
  if (!apply) { console.log('Dry run: nothing sent. Add --apply after the owner approved.'); process.exit(0) }
  const r = await weekly.sendNewsletterIssue(payload, issue.id)
  console.log(JSON.stringify(r, null, 2))
  process.exit(r.failed.length ? 1 : 0)
} else if (cmd === 'skip') {
  const issue = await weekly.findWeeklyIssue(payload)
  if (!issue) { console.log('No issue for this week, nothing to skip.'); process.exit(1) }
  if (issue.status !== 'draft') { console.log(`Issue ${issue.id} is already ${issue.status}; left alone.`); process.exit(0) }
  const r = await weekly.skipNewsletterIssue(payload, issue.id)
  console.log(`Issue ${r.id} (${weekly.weekLabel(new Date(r.weekOf))}) marked ${r.status}. Nothing was sent.`)
} else {
  console.log(`Unknown command "${cmd}". Use preview, draft, test, send or skip.`)
  process.exit(1)
}
process.exit(0)
