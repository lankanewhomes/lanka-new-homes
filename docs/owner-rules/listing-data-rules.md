# Listing and data rules

| Rule | Detail |
|---|---|
| Where data lives | Supabase (projects, developers, neighborhoods, lands, leads...). Read `docs/supabase-workflow.md` and `docs/supabase-schema.sql` before touching a data model |
| New field | Push the matching column/schema change to Supabase in the same change |
| Never delete | Never drop a column or delete data without asking first |
| Never invent numbers | Only figures the developer published; disclose any estimate; never compute an average from estimates |
| Sold-out listings | Do not add sold-out projects ("if its sold out, i dont want to add"); a project with at least 1 unit left is added; mark existing sold-out ones Sold Out. Check the developer's own page first |
| New listings | Add as unpublished drafts, give a preview link (`/listing-preview/<slug>`), publish only when the owner says |
| Never repost | Skip a listing already posted anywhere |
| Developer page | Logo (copy to our storage), phone/email, website, social links (Facebook, Instagram, WhatsApp), hours, about text, awards if published (say if none), backend reference links |
| Developer names | Never tag or name developers in social posts |
| Neighbourhood | Link each project to an existing neighbourhood page when one exists (Colombo 03 = Kollupitiya, 04 = Bambalapitiya, 09 = Dematagoda); create new ones only with researched content and credited photos |
| Hero image | A render or photo, never a floor/master plan; plans go to Floor Plans / Block Plan |
| Photos with developer names | Skip them in social content |
| Backend means | `/dashboard`, not `/cms` (2026-11-15) |
| Scripts | Save data-changing scripts in `scripts/` and push them; dry-run first (`--apply` to write) |
| After a data change | Pages can show an old cached copy until the next deploy: verify on the live page |
| Phone numbers | Never store lead or contact phone numbers in memory or docs |

## New listings: source and sold-out (owner 2026-12-09)

- PropertyGuide is only the LIST of projects to add. Facts, photos and floor plans come from the DEVELOPER's OWN website ("don't just rely on PropertyGuide"). A developer with no own site / no project page cannot be added: tell the owner.
- Never add a FULLY sold-out listing (every unit type SOLD / "Sold Out" on the developer's own site; Aquaria by Access Residencies). If SOME unit types are sold and some are left (Zion), add the listing with ALL its floor plans: the sold ones with availability "Sold Out", the rest "Available" (owner 2026-12-10).
- Build as UNPUBLISHED drafts, one whole developer at a time when possible, owner reviews the preview link, then says "publish".
- No price on the developer's site = "Contact for pricing" (0). Add a badge only from a fact the developer states.
- Cross-check a developer's own site list against ours first: Home Lands Skyline and Prime Lands (apartments and houses) are already complete.
- Exception (owner 2026-12-10): Aquaria by Access Residencies is fully sold out but was published on the owner's word ("it's ok if it's sold out for this listing"). The rule still stands for every other listing.
