/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-17: "check all of them" (Blue Ocean listings). Ramanathan Avenue's photos "Project view 1-5" are the developer's 3D unit
// layouts; each picture is titled "Project - Ramanathan Avenue, Dehiwala / UNIT X". Relabel them so the gallery says what they are.
// They stay gallery photos only, not floor plans (no sizes published). Dry run by default; --apply writes.
//   NODE_ENV=production npx tsx scripts/fix-ramanathan-gallery-labels-2026-12-17.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const LABELS: Record<string, string> = { 'Project view 1': '3D layout, Unit D', 'Project view 2': '3D layout, Unit E', 'Project view 3': '3D layout, Unit C', 'Project view 4': '3D layout, Unit B', 'Project view 5': '3D layout, Unit A' }
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: 'ramanathan-avenue-dehiwala' } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
const gallery = (p.gallery ?? []).map(({ id: _i, ...g }: any) => ({ ...g, label: LABELS[g.label] ?? g.label }))
console.log(gallery.map((g: any) => g.label).join(' ; '))
if (apply) await payload.update({ collection: 'projects', id: p.id, data: { gallery } as never, overrideAccess: true })
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
