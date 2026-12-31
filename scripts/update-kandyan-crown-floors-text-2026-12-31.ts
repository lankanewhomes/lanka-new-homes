/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-31: double check Kandyan Crown (158). blueoceangroup.lk (read 2026-12-31) says 04 residential floors,
// 14 residences, 02 parking levels; no brochure is published. One highlight still said "05 residential floors": fix it
// and any other "5 floors" wording in the text.
//   $env:NODE_ENV="production"; npx tsx scripts/update-kandyan-crown-floors-text-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects' as never, id: 158, depth: 0, overrideAccess: true })
const fix = (s: string) =>
  s.replace(/\b0?5 residential floors\b/gi, '04 residential floors').replace(/\bfive residential floors\b/gi, 'four residential floors').replace(/\bfive floors\b/gi, 'four floors')
const data: any = {}
const hl = (p.highlights || []).map((h: any) => (typeof h === 'string' ? fix(h) : { ...h, text: h.text && fix(h.text) }))
if (JSON.stringify(hl) !== JSON.stringify(p.highlights)) data.highlights = hl.map((h: any) => (typeof h === 'string' ? h : (({ id: _i, ...r }) => r)(h)))
for (const k of ['summary', 'description', 'constructionStageNote']) {
  const v = p[k]
  if (typeof v === 'string' && fix(v) !== v) data[k] = fix(v)
}
console.log(JSON.stringify(data, null, 1))
if (typeof p.description !== 'string') console.log('description is not a string:', typeof p.description, JSON.stringify(p.description).match(/.{0,60}(5|five)[^"]{0,40}floor.{0,40}/gi))
if (apply && Object.keys(data).length) { await payload.update({ collection: 'projects' as never, id: 158, data, overrideAccess: true }); console.log('applied') }
process.exit(0)
