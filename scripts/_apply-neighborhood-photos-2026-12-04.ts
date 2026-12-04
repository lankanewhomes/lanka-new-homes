// Adds regional Unsplash photos to 7 neighbourhood pages that had no photo (owner 2026-12-04: "Do 1-3" after the photo hunt).
// None of these villages has a photo that names it, so every caption says the photo shows the wider region, not the village.
// Photos were downloaded to C:\LNH\artifacts\2026-12-04 neighborhood photos\ and checked by eye.
//   PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_apply-neighborhood-photos-2026-12-04.ts   (add --apply to write)
//   then:        npm run images:presize
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { config as loadEnv } from 'dotenv'

loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const apply = process.argv.includes('--apply')
const DIR = 'C:/LNH/artifacts/2026-12-04 neighborhood photos'

type P = { file: string; key: string; author: string; page: string; caption: string; landmark?: string }
const RATNAPURA_1: P = { file: 'ratnapura-1.jpg', key: 'ratnapura-waterfall', author: 'Ranmali Kirinde', page: 'https://unsplash.com/photos/QsrJ3UhMfhM', caption: 'A waterfall in the Ratnapura District, the district Godakawela belongs to (regional photo, not Godakawela itself)' }
const RATNAPURA_2: P = { file: 'ratnapura-2.jpg', key: 'ratnapura-waterfall-2', author: 'Ranmali Kirinde', page: 'https://unsplash.com/photos/t57CYukMEes', caption: 'Falling water over rock in the Ratnapura District (regional photo, not Godakawela itself)' }
const KALUTARA: P = { file: 'kalutara-1.jpg', key: 'kalutara-river-boats', author: 'Eshan Malaviarachchi', page: 'https://unsplash.com/photos/Mmy9z0LMxVM', caption: 'Wooden boats on a river at Kalutara South, in the Kalutara District (regional photo, not Moronthuduwa itself)' }
const KURUNEGALA: P = { file: 'kurunegala-1.jpg', key: 'kurunegala-forest', author: 'Hasanka Maldeniya', page: 'https://unsplash.com/photos/__Y2Nh19pu8', caption: 'Tree canopy in the Kurunegala District (regional photo, not Malkaduwawa itself)' }
const GALLE: P = { file: 'galle-1.jpg', key: 'galle-fort-lighthouse', author: 'y yu', page: 'https://unsplash.com/photos/fnySGfSMY-s', caption: 'The lighthouse at Galle Fort, in the Galle District (regional photo, not Bogahagoda itself)', landmark: 'Galle Fort lighthouse' }
const COLOMBO: P = { file: 'colombo-1.jpg', key: 'colombo-lotus-tower', author: 'Tharoushan Kandarajah', page: 'https://unsplash.com/photos/KtDXt7DyfVM', caption: 'A train on the tracks leading toward the Lotus Tower in Colombo (city photo, not the neighbourhood itself)', landmark: 'Lotus Tower' }

const PLAN: Record<string, P[]> = {
  godakawela: [RATNAPURA_1, RATNAPURA_2],
  moronthuduwa: [KALUTARA],
  malkaduwawa: [KURUNEGALA],
  bogahagoda: [GALLE],
  kawdana: [COLOMBO],
  kolonnawa: [COLOMBO],
  watarappala: [COLOMBO],
}

const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1`
const H = { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
const id = () => crypto.randomBytes(12).toString('hex')

for (const [slug, photos] of Object.entries(PLAN)) {
  const [row] = await (await fetch(`${base}/neighborhoods?slug=eq.${slug}&select=slug,data`, { headers: H })).json()
  if (!row) { console.log('MISSING page', slug); continue }
  if (row.data.heroImage || (row.data.gallery ?? []).length) { console.log('SKIP (already has a photo)', slug); continue }
  const gallery: Record<string, unknown>[] = []
  for (const [i, p] of photos.entries()) {
    const key = `neighborhoods/${slug}/${slug}_${i === 0 ? 'hero' : `photo-${i}`}_${p.key}.jpg`
    const url = apply ? await mirrorToR2(key, fs.readFileSync(path.join(DIR, p.file)), 'image/jpeg') : `(dry run) ${key}`
    gallery.push({ id: id(), url, credit: `Photo: ${p.author} / Unsplash`, caption: p.caption, ...(p.landmark ? { landmark: p.landmark } : {}), sourceUrl: p.page })
  }
  const first = gallery[0] as { url: string; credit: string; sourceUrl: string }
  const data = { ...row.data, heroImage: first.url, heroImageCredit: first.credit, heroImageSourceUrl: first.sourceUrl, gallery }
  console.log(`${apply ? 'APPLY' : 'dry  '} ${slug}: ${gallery.length} photo(s)`)
  if (apply) {
    const res = await fetch(`${base}/neighborhoods?slug=eq.${slug}`, { method: 'PATCH', headers: H, body: JSON.stringify({ data }) })
    if (!res.ok) console.log('  write failed', res.status, await res.text())
  }
}
process.exit(0)
