/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Viyathpura (191) had no Key Features in the database (like its floor plans and gallery). Restores the UDA's own list from
// import-uda-housing-drafts-2026-11-27.ts in the room-box layout (a title per box). Only runs when unitFeatures is empty. Dry run by default.
//   NODE_ENV=production npx tsx scripts/restore-viyathpura-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const group = (key: string, label: string, rows: [string, string][]) => ({ key, label, items: rows.map(([field_other, value_other]) => ({ field_other, value_other })) })
const unitFeatures = [
  group('utilities', 'Utilities & Services', [['Gas', 'Central gas system'], ['Water & Electricity', 'Individual meters for water and electricity'], ['Waste Management', 'Daily waste management']]),
  group('building-services', 'Building Services', [['Power Backup', 'Emergency generator for common areas']]),
  group('safety-security', 'Safety & Security', [['Security', '24-hour security system'], ['Security', 'CCTV coverage'], ['Fire Safety', 'Fire detection and firefighting system']]),
  group('sustainability', 'Sustainability', [['Solar Power', 'Solar system for common area lighting']]),
]
const p: any = await payload.findByID({ collection: 'projects', id: 191, depth: 0, overrideAccess: true })
if (p.slug !== 'viyathpura-pannipitiya') throw new Error('unexpected project')
const have = (p.unitFeatures ?? []).reduce((n: number, g: any) => n + (g.items?.length ?? 0), 0)
console.log('items now', have)
if (have) { console.log('already has Key Features, nothing to do'); process.exit(0) }
if (apply) { await payload.update({ collection: 'projects', id: 191, data: { unitFeatures } as never, overrideAccess: true }); console.log('saved') }
process.exit(0)
