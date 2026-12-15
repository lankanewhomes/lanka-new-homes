/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner request 2026-12-15 (Search Console): /projects/viman-ja-ela-apartments has 743 impressions at position 9 but only a 1.2% CTR.
// The generated description was ~290 characters (Google cut it before the price) and the title had no price or brochure/plans hook.
// This sets the SEO title and description in the project's Search engine & sharing group; the sync hook pushes them to Supabase.
// Price (Rs. 33,000,000), location, 2 and 3 bedrooms, 6-acre gated site, expressway, brochure and floor plans are all on the listing already.
// Idempotent. Dry run by default.   NODE_ENV=production npx tsx scripts/set-viman-seo-2026-12-15.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const p = await getPayload({ config: cfg })
const SLUG = 'viman-ja-ela-apartments'
const seoTitle = 'VIMAN Ja-Ela Apartments: Rs. 33M, Brochure & Plans'
const seoDescription = 'VIMAN Ja-Ela: 2 and 3 bedroom apartments from Rs. 33M on a 6-acre gated site by the expressway. See floor plans, download the brochure, enquire direct.'
const x: any = (await p.find({ collection: 'projects' as never, where: { slug: { equals: SLUG } } as never, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
if (!x) throw new Error('project not found')
console.log('before:', JSON.stringify({ seoTitle: x.seo?.seoTitle, seoDescription: x.seo?.seoDescription }))
console.log('after :', JSON.stringify({ seoTitle, seoDescription }), seoTitle.length, seoDescription.length)
if (apply) {
  const { seoPreview, ...rest } = x.seo || {}
  void seoPreview
  await p.update({ collection: 'projects' as never, id: x.id, data: { seo: { ...rest, seoTitle, seoDescription } } as never, overrideAccess: true })
}
console.log(apply ? 'applied' : 'DRY RUN')
process.exit(0)
