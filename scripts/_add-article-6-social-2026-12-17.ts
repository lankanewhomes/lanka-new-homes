/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs where article 6 (managing-your-sri-lanka-home-from-abroad) was posted on 2026-12-17 (owner: "share it social media now"): LinkedIn company page,
// the Facebook Page, our own Facebook group and three community groups. Kind article, blog_slug set, group_name / group_url for groups.
// Safe to re-run: skips rows whose permalink is already logged.   Run with NODE_ENV=production:  npx tsx scripts/_add-article-6-social-2026-12-17.ts
import path from "node:path"
import { config as loadEnv } from "dotenv"
loadEnv({ path: path.join(process.cwd(), ".env.local") })
const cfg = ((await import("../payload.config")) as any).default
const { getPayload } = await import("payload")
const payload = await getPayload({ config: cfg })

const SLUG = "managing-your-sri-lanka-home-from-abroad"
const TITLE = "Managing Your Sri Lanka Home from Abroad: Caretakers, Rentals and Repairs"
const COVER = `https://media.lankanewhomes.com/blog/${SLUG}/preview.png`
const URL_ = `https://www.lankanewhomes.com/blog/${SLUG}`
const PAGE_TEXT = "Own a home in Sri Lanka but live abroad? The house will not look after itself. Our new guide covers who should look after it, how a written caretaker agreement protects your land, what you owe on an apartment, renting it out, bills and repairs. It has a five-dates timeline, a care calendar for the rainy seasons and a checklist you can tick off before you fly back.\n\nhttps://www.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad"
const LI_TEXT = "Own a home in Sri Lanka but live abroad? The house will not look after itself. Someone has to open it, pay the bills, fix the leak and keep the land safe.\n\nWhat to set up before you fly back:\n- One person in charge, with their duties in writing.\n- A signed agreement that names you as the owner. Under Sri Lankan law, someone who holds land undisturbed for ten years can claim it.\n- In an apartment, the monthly charge paid on time. Unpaid charges can become a charge on your unit.\n- A registered power of attorney, only if someone must sign for you.\n- A repair fund, and checks before each monsoon.\n- Dated photos or a video call every month.\n\nOur guide covers caretakers, renting it out, bills and repairs, with a checklist:\nhttps://www.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad\n\nWho looks after your home in Sri Lanka while you are away?\n\n#SriLanka #SriLankansAbroad #SriLankaRealEstate #PropertyManagement #LankaNewHomes"
const GROUP = { own: "For Sri Lankans living abroad: own a home back in Sri Lanka? Here is how to look after it from abroad: choosing a caretaker, keeping your land safe, apartment charges, renting it out, bills and repairs, with a care calendar and a checklist to tick off before you fly back. https://www.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad\n\nWho looks after your home in Sri Lanka while you are away?\n\n– Rupan, LankaNewHomes", swiss: "For Sri Lankans in Switzerland: own a home back in Sri Lanka? Here is how to look after it from abroad: choosing a caretaker, keeping your land safe, apartment charges, renting it out, bills and repairs, with a care calendar and a checklist to tick off before you fly back. https://www.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad\n\nWho looks after your home in Sri Lanka while you are away?\n\n– Rupan, LankaNewHomes", uk: "For Sri Lankans in the UK: own a home back in Sri Lanka? Here is how to look after it from abroad: choosing a caretaker, keeping your land safe, apartment charges, renting it out, bills and repairs, with a care calendar and a checklist to tick off before you fly back. https://www.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad\n\nWho looks after your home in Sri Lanka while you are away?\n\n– Rupan, LankaNewHomes" }
const OWN_GROUP = { name: "Sri Lanka New Homes & Land for Sale", url: "https://www.facebook.com/groups/1676597460683522/" }

const rows: any[] = [
  { platform: "linkedin", externalId: "7539365410694127617", permalink: "https://www.linkedin.com/feed/update/urn:li:activity:7539365410694127617/", caption: LI_TEXT },
  { platform: "facebook", externalId: "122130634065482984", permalink: "https://www.facebook.com/lankanewhomes/posts/pfbid0zt8ngGTVwDR6pBVwQWiXUuu6j1yc2CC2wq4mZDyQe4p3jiJFRWyzH74EbyZMs24Cl", caption: PAGE_TEXT },
  { platform: "facebook", externalId: "1688923982784203", permalink: "https://www.facebook.com/groups/1676597460683522/posts/1688923982784203/", groupName: OWN_GROUP.name, groupUrl: OWN_GROUP.url, caption: GROUP.own },
  { platform: "facebook", externalId: "2349974405823148", permalink: "https://www.facebook.com/groups/863242081163062/posts/2349974405823148/", groupName: "Switzerland Tamil People", groupUrl: "https://www.facebook.com/groups/863242081163062/", caption: GROUP.swiss },
  { platform: "facebook", externalId: "1502854865138110", permalink: "https://www.facebook.com/groups/543926817697591/posts/1502854865138110/", groupName: "Sri Lankans Live in London", groupUrl: "https://www.facebook.com/groups/543926817697591/", caption: GROUP.uk },
  // SLUK holds posts for admin approval, so there is no post id yet: the permalink points at our pending list for that group.
  { platform: "facebook", permalink: "https://www.facebook.com/groups/260462225303701/my_pending_content#managing-your-sri-lanka-home-from-abroad", groupName: "SLUK (Sri Lankan Community in the UK)", groupUrl: "https://www.facebook.com/groups/260462225303701/", caption: GROUP.uk, note: "Pending admin approval when logged (2026-12-17)" },
]
for (const r of rows) {
  const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
  if (ex.docs.length) { console.log(r.platform, r.groupName ?? 'page', 'already logged', ex.docs[0].id); continue }
  const { note, ...data } = r
  const doc = await payload.create({
    collection: 'social-posts', overrideAccess: true,
    data: { ...data, kind: 'article', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', blogSlug: SLUG, mediaUrl: COVER, thumbnailUrl: COVER, postedAt: new Date().toISOString(), details: { articleTitle: TITLE, articleUrl: URL_, listingType: 'business', topic: `Article: ${TITLE}`, ...(note ? { note } : {}) } } as any,
  })
  console.log('created', r.platform, r.groupName ?? 'page', doc.id)
}
process.exit(0)
