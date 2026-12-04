// The daily report to the owner from the command line (owner, 2026-12-04: "send the email to lankanewhomes@gmail.com"). Reads .env.local.
//   npx tsx scripts/daily-digest.ts preview     build the last 24 hours from the live database and print the numbers; OUT=<folder> also saves daily-report.html. Sends nothing.
//   npx tsx scripts/daily-digest.ts send        send that report now to the owner's Gmail (the cron does this at 9:00 am Toronto time)
//   NOW=2026-12-03T14:00:00Z ...                run as if it were that instant (the window is the 24 hours before the top of that hour)
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const SITE = 'https://www.lankanewhomes.com'
process.env.NEXT_PUBLIC_SITE_URL = SITE
process.env.NEXT_PUBLIC_SERVER_URL = SITE

const cmd = process.argv[2] ?? 'preview'
const now = process.env.NOW ? new Date(process.env.NOW) : new Date()
const { getPayload } = await import('payload')
const payload = await getPayload({ config: (await import('../payload.config')).default })
const digest = await import('../src/lib/daily-digest')

if (cmd === 'preview') {
  const d = await digest.buildDailyDigest(payload, now)
  console.log(`Window: ${d.label}`)
  console.log(`Page views ${d.now.views} (before ${d.before.views}), visitors ${d.now.visitors}, leads ${digest.leadCount(d)} (before ${d.leadsBefore}), contact clicks ${d.now.contactClicks}`)
  console.log('\n| Event | Last 24 hours | Before |\n|---|---|---|')
  d.events.forEach((e) => console.log(`| ${e.label} | ${e.count} | ${e.before} |`))
  console.log('\n| Lead | Country | How | Listing | Developer | Time |\n|---|---|---|---|---|---|')
  d.leads.forEach((l) => console.log(`| ${l.name} | ${l.country} | ${l.how} | ${l.listing} | ${l.developer} | ${l.at} |`))
  console.log(`\nWaiting for a first reply: ${d.waiting.total} (${d.waiting.olderThanWindow} older than a day)`)
  if (process.env.OUT) {
    const { renderDailyDigestHTML } = await import('../src/lib/daily-digest-email')
    const fs = await import('node:fs')
    fs.mkdirSync(process.env.OUT, { recursive: true })
    const file = path.join(process.env.OUT, 'daily-report.html')
    fs.writeFileSync(file, renderDailyDigestHTML(d))
    console.log(`Saved ${file}`)
  }
} else if (cmd === 'send') {
  const r = await digest.sendDailyDigest(payload, now)
  console.log(`Sent to ${r.to}: ${r.subject}`)
} else {
  console.log(`Unknown command "${cmd}". Use preview or send.`)
  process.exit(1)
}
process.exit(0)
