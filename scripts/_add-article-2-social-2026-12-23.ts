/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs where article 2 (buy-new-or-build-your-own-home-in-sri-lanka) was posted on 2026-12-23 (owner: "psot it everywhere and geoups", then "post it"):
// LinkedIn company page, the Facebook Page, our own Facebook group and three community groups. Kind article, blog_slug set, group_name / group_url for groups.
// Captions are read from the posting files on this PC (lnh-reels/post/a2-*.txt and Social Queue/LinkedIn articles/12-buy-or-build.txt).
// Safe to re-run: skips rows whose permalink is already logged.   Run with NODE_ENV=production:  npx tsx scripts/_add-article-2-social-2026-12-23.ts
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { config as loadEnv } from "dotenv"
loadEnv({ path: path.join(process.cwd(), ".env.local") })
const cfg = ((await import("../payload.config")) as any).default
const { getPayload } = await import("payload")
const payload = await getPayload({ config: cfg })

const SLUG = "buy-new-or-build-your-own-home-in-sri-lanka"
const TITLE = "Buy New or Build Your Own in Sri Lanka?"
const COVER = `https://media.lankanewhomes.com/blog/${SLUG}/preview.png`
const URL_ = `https://www.lankanewhomes.com/blog/${SLUG}`
const POST = path.join(os.homedir(), "lnh-reels", "post")
const read = (f: string) => fs.readFileSync(f, "utf8").trim()
const PAGE_TEXT = read(path.join(POST, "a2-page.txt"))
const LI_TEXT = read(path.join(os.homedir(), "Desktop", "Social Queue", "LinkedIn articles", "12-buy-or-build.txt"))
const GROUP = { own: read(path.join(POST, "a2-grp-own.txt")), swiss: read(path.join(POST, "a2-grp-swiss.txt")), uk: read(path.join(POST, "a2-grp-uk.txt")) }
const OWN_GROUP = { name: "Sri Lanka New Homes & Land for Sale", url: "https://www.facebook.com/groups/1676597460683522/" }

const rows: any[] = [
  { platform: "linkedin", externalId: "7541372254413103104", permalink: "https://www.linkedin.com/feed/update/urn:li:activity:7541372254413103104/", caption: LI_TEXT },
  { platform: "facebook", externalId: "122131636035482984", permalink: "https://www.facebook.com/lankanewhomes/posts/pfbid02hjESU9m66F5N2b55GtLE582miCVi63DTvnAceqTzzQCtfjjZTYHLS3yx2ccdemH8l", caption: PAGE_TEXT, note: "No web link in the Page post: the Page has no free links left this month" },
  { platform: "facebook", externalId: "1694498122226789", permalink: "https://www.facebook.com/groups/1676597460683522/posts/1694498122226789/", groupName: OWN_GROUP.name, groupUrl: OWN_GROUP.url, caption: GROUP.own },
  { platform: "facebook", externalId: "2355834635237125", permalink: "https://www.facebook.com/groups/863242081163062/posts/2355834635237125/", groupName: "Switzerland Tamil People", groupUrl: "https://www.facebook.com/groups/863242081163062/", caption: GROUP.swiss },
  { platform: "facebook", externalId: "1508696657887264", permalink: "https://www.facebook.com/groups/543926817697591/posts/1508696657887264/", groupName: "Sri Lankans Live in London", groupUrl: "https://www.facebook.com/groups/543926817697591/", caption: GROUP.uk },
  // SLUK holds posts for admin approval, so there is no post id yet: the permalink points at our pending list for that group.
  { platform: "facebook", permalink: `https://www.facebook.com/groups/260462225303701/my_pending_content#${SLUG}`, groupName: "SLUK (Sri Lankan Community in the UK)", groupUrl: "https://www.facebook.com/groups/260462225303701/", caption: GROUP.uk, note: "Pending admin approval when logged (2026-12-23)" },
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
