/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner request 2026-12-15: Nova Resort Apartments Overview showed every highlight twice ("check this again why is listed twice").
// Cause: the saved highlights array held each line twice. Same fault found on 4 more projects (canterbury-lexus, mantra-kandy,
// ocean-breeze-residencies-hikkaduwa, street-rush-residencies-mount-lavinia). This keeps the first copy of each line, in order, nothing else.
// Idempotent. Dry run by default.   NODE_ENV=production npx tsx scripts/dedupe-listing-highlights-2026-12-15.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const p = await getPayload({ config: cfg })
const text = (h: any) => (typeof h === 'string' ? h : h?.text ?? h?.highlight ?? JSON.stringify(h))
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')
const all = (await p.find({ collection: 'projects' as never, limit: 1000, overrideAccess: true, depth: 0, pagination: false })).docs as any[]
for (const x of all) {
  const list: any[] = x.highlights || []
  const seen = new Set<string>()
  const kept = list.filter((h) => { const k = norm(text(h)); if (seen.has(k)) return false; seen.add(k); return true })
  if (kept.length === list.length) continue
  console.log(x.id, x.slug, `${list.length} -> ${kept.length}`)
  if (apply) await p.update({ collection: 'projects' as never, id: x.id, data: { highlights: kept.map((h) => (typeof h === 'string' ? h : { ...h, id: undefined })) } as never, overrideAccess: true })
}
console.log(apply ? 'applied' : 'DRY RUN')
process.exit(0)
