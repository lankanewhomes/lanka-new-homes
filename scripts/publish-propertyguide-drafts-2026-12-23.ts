/* eslint-disable @typescript-eslint/no-explicit-any -- one-off publish script */
// Owner, 2026-12-23 09:08Z: "I clicked make it live on the artifacts" ("New projects to check" page; answers saved per listing slug).
// Publishes ONLY the drafts given with --only (the ones the owner marked "Make it live") and un-hides their developer profiles.
// Dry run by default; --apply writes.
//   $env:NODE_ENV="production"; npx tsx scripts/publish-propertyguide-drafts-2026-12-23.ts --only a,b [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const argv = process.argv.slice(2)
const apply = argv.includes('--apply')
const onlyArg = argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : ''
const only = onlyArg.split(',').map((s) => s.trim()).filter(Boolean)
if (!only.length) { console.log('Give --only slug1,slug2'); process.exit(1) }
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
for (const slug of only) {
  const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })
  const p = r.docs[0]
  if (!p) { console.log('NOT FOUND', slug); continue }
  const devId = typeof p.developer === 'object' ? p.developer?.id : p.developer
  const dev: any = devId ? await payload.findByID({ collection: 'developers', id: devId, depth: 0, overrideAccess: true }) : null
  console.log(`${slug} id ${p.id} published=${p.isPublished} | developer ${dev?.slug ?? '-'} hidden=${dev?.hide_from_site ?? '-'}`)
  if (!apply) continue
  if (!p.isPublished) await payload.update({ collection: 'projects', id: p.id, data: { isPublished: true } as any, overrideAccess: true })
  if (dev?.hide_from_site) await payload.update({ collection: 'developers', id: dev.id, data: { hide_from_site: false } as any, overrideAccess: true })
  console.log('  -> live, developer shown')
}
process.exit(0)
