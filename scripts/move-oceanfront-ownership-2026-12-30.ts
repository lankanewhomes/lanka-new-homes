/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "Ownership ... isnt this suppose to be in a different section. its in key features" (Oceanfront Marine Drive, id 176).
// Moves the "Ownership" Key Features group into the Ownership & Services box (After-Sales & Services: Property Management, Warranty).
// --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 176, depth: 0, overrideAccess: true })
const own = p.unitFeatures.find((g: any) => g.label === 'Ownership' || g.key_other === 'Ownership')
if (!own) { console.log('no Ownership group in key features'); process.exit(0) }
const val = (f: string) => own.items.find((i: any) => (i.field_other ?? i.field) === f)?.value_other ?? null
const items = [
  { field: 'Property Management', value: val('Management') },
  { field: 'Warranty', value: val('Guarantee') },
].filter((i) => i.value)
console.log('moving', JSON.stringify(items))
const services = [...(p.ownershipServices ?? []), { key: 'After-Sales & Services', items }]
if (apply) {
  await payload.update({ collection: 'projects', id: 176, data: { unitFeatures: p.unitFeatures.filter((g: any) => g !== own), ownershipServices: services } as any, overrideAccess: true })
  console.log('saved')
}
process.exit(0)
