// Shared look for the developer-facing emails (owner, 2026-10-16: "the email design needs a better design, update the logo"): dark header with
// the white logo, orange top rule, big heading, numbered cards, an orange button and a quiet footer. Table layout and inline styles only,
// so it renders in Gmail and Outlook. The logo is a PNG on the public site (SVG is blocked by most mail clients).
// The logo PNG has the dark header colour baked in (owner, 2026-11-22: "black background for where the image is"), so the white logo
// always sits on black even when a mail app's dark mode recolours the header cell.
// The header cell also paints its colour as a background image (a one-colour gradient): dark mode in the Gmail app flips background
// colours but leaves background images alone, so the whole header container stays black (owner, 2026-11-22).
export const esc = (v: unknown) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const INK = '#1c1c20'
const TEXT = '#2b2b29'
const MUTED = '#6b6a66'
const LINE = '#e4e2db'
const PAPER = '#f3efe8'
const ORANGE = '#f47b36'
const SITE = 'https://www.lankanewhomes.com'
const FONT = "'Avenir Next',Avenir,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif" // the website's own stack (--font-ref-sans), owner 2026-12-09: "for the email use the same font as the website"
/** The website's own stack (--font-ref-sans: Avenir, then the system fonts); used on the listing and article cards so they read like the site. Mail apps without Avenir fall back to the system font. */
const CARD_FONT = "'Avenir Next',Avenir,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

/** Background for a dark box that must stay dark in the Gmail app's dark mode (owner, 2026-11-22: every dark container stays black). Dark mode
 *  flips background colours but not background images, so the colour is also painted as a one-colour gradient. */
export const darkBg = (color = INK) => `background-color:${color};background-image:linear-gradient(${color},${color});`

/** Light text inside a darkBg box. Gmail's dark mode would turn it dark (unreadable on the pinned dark box); these two blend-mode wrappers
 *  turn it back to light. The classes only do anything inside Gmail (the `u + .body` rule in emailShell); elsewhere they are plain divs. */
export const lightOnDark = (html: string) => `<div class="gm-screen"><div class="gm-diff">${html}</div></div>`

/** One style for every note (questions, why you got this, unsubscribe): white, divider line, small grey centred text. Notes sit ABOVE the dark footer; the dark footer is always the last thing in the email (owner, 2026-11-23). */
export const emailNoteRow = (html: string, bg = '#ffffff') => `  <tr><td style="padding:18px 32px;background:${bg};border-top:1px solid ${LINE};font-size:12px;line-height:1.6;color:#8a8a8a;text-align:center;">${html}</td></tr>`

const FOLLOW_LINKS = `Follow us:&nbsp; <a href="https://www.instagram.com/lankanewhomes/" style="color:#ffffff;text-decoration:underline;">Instagram</a>&nbsp; ·&nbsp; <a href="https://www.facebook.com/lankanewhomes" style="color:#ffffff;text-decoration:underline;">Facebook</a> &nbsp;·&nbsp; <a href="https://www.tiktok.com/@lankanewhomes" style="color:#ffffff;text-decoration:underline;">TikTok</a> &nbsp;·&nbsp; <a href="https://www.linkedin.com/company/144207855/" style="color:#ffffff;text-decoration:underline;">LinkedIn</a>`

/** The pill from the Branding artifact (dark 85% black, white site mark, "lankanewhomes.com", 6px corners). Inline, for the right end of the footer's follow line. */
const footerPillHtml = () =>
  `<table class="ft-pill" role="presentation" cellpadding="0" cellspacing="0" align="right"><tr><td bgcolor="#373737" style="${darkBg('#373737')}padding:7px 13px 7px 9px;border-radius:6px;"><a href="${SITE}" style="text-decoration:none;color:#ffffff;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle" style="padding:0 9px 0 0;line-height:0;"><img src="${SITE}/brand/lankanewhomes-mark-on-white.png" width="20" height="20" alt="" style="display:block;border:0;width:20px;height:20px;"></td><td valign="middle" style="font-family:Archivo,Arial,Helvetica,sans-serif;font-size:14px;font-weight:400;line-height:20px;letter-spacing:0.14px;color:#ffffff;">${lightOnDark('lankanewhomes.com')}</td></tr></table></a></td></tr></table>`

/** The dark footer, always the last row. With `pill`, the follow links sit on the left and the site pill on the same line at the far right. */
function darkFooter(pill?: boolean): string {
  const top = `Discover new homes and land for sale across Sri Lanka, all in one place.<br><a href="${SITE}" style="color:#ffffff;text-decoration:underline;">www.lankanewhomes.com</a>`
  if (!pill) return `  <tr><td bgcolor="${INK}" style="${darkBg()}padding:22px 32px;font-size:12px;line-height:1.7;color:#b9b8b2;">${lightOnDark(`${top}<br>${FOLLOW_LINKS}`)}</td></tr>`
  // Order (owner, 2026-12-10): the tagline and site address on top, then the "Follow us" links on ONE line (never wrapping) with the site pill at the end of that line; on a phone the pill drops under the links.
  return `  <tr><td class="ft-pad" bgcolor="${INK}" style="${darkBg()}padding:22px 32px;font-size:12px;line-height:1.7;color:#b9b8b2;">${lightOnDark(top)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;"><tr><td class="ft-col" valign="middle" style="font-size:12px;line-height:1.7;color:#b9b8b2;white-space:nowrap;">${lightOnDark(FOLLOW_LINKS)}</td><td class="ft-col" align="right" valign="middle" style="white-space:nowrap;">${footerPillHtml()}</td></tr></table></td></tr>`
}

export function emailShell(opts: { preheader: string; title: string; body: string; footerNote?: string; /** Second note: how to get help (after "why you got this"). */ helpNote?: string; /** Full table row placed after the notes, just above the dark footer (the unsubscribe line of a newsletter). */ lastRow?: string; /** A full table row placed above the logo header (the newsletter's small grey line). */ topRow?: string; /** A full table row that replaces the notes and the dark footer (only the newsletter, which has its own light footer with the unsubscribe link). */ ownFooter?: string; /** Put the dark "lankanewhomes.com" pill on the "Follow us" line of the dark footer, all the way to the right (owner, 2026-12-10, developer invite). */ footerPill?: boolean }): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(opts.title)}</title><style>u + .body .gm-screen{background:#000;mix-blend-mode:screen;}u + .body .gm-diff{background:#000;mix-blend-mode:difference;}@media only screen and (max-width:520px){.ft-pad{padding:20px 20px 24px!important;}.ft-col{display:block!important;width:100%!important;text-align:left!important;}.ft-pill{margin:14px 0 0 0!important;float:none!important;}.ft-pill td{text-align:left!important;}}</style></head>
<body class="body" style="margin:0;background:${PAPER};font-family:${FONT};color:${TEXT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:28px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid ${LINE};">
${opts.topRow ?? ''}
  <tr><td bgcolor="${INK}" style="${darkBg()}border-top:4px solid ${ORANGE};padding:26px 32px;"><a href="${SITE}" style="text-decoration:none;"><img src="${SITE}/brand/lankanewhomes-logo-white-on-dark.png" width="124" alt="LankaNewHomes" style="display:block;border:0;width:124px;height:auto;background:${INK};font-size:20px;font-weight:700;color:#ffffff;"></a></td></tr>
${opts.body}
${opts.ownFooter ?? `${opts.footerNote === '' ? '' : (opts.footerNote === undefined ? emailNoteRow('You are receiving this because your company or project is listed on LankaNewHomes.', PAPER) : emailNoteRow(opts.footerNote))}
${opts.helpNote ? emailNoteRow(opts.helpNote) : ''}
${opts.lastRow ?? ''}
  ${darkFooter(opts.footerPill)}
`}
</table></td></tr></table></body></html>`
}

export const emailHero = (title: string, lead?: string) =>
  `  <tr><td style="padding:34px 32px 6px;"><h1 style="margin:0;font-size:30px;font-weight:400;line-height:1.2;letter-spacing:-0.01em;color:${INK};">${title}</h1>${lead ? `<p style="margin:14px 0 0;font-size:16px;line-height:1.6;color:${MUTED};">${lead}</p>` : ''}</td></tr>`

export const emailPara = (html: string, muted = false) => `  <tr><td style="padding:12px 32px 4px;font-size:15px;line-height:1.65;color:${muted ? MUTED : TEXT};">${html}</td></tr>`

// Same look as the site's .badge-verified pill (globals.css): blue #42A5F5, white text, 3px corners, 11px bold uppercase (owner 2026-12-08).
export const verifiedPill = () =>
  `<span style="display:inline-block;background:#42a5f5;border:1px solid #42a5f5;color:#ffffff;font-size:11px;font-weight:700;line-height:1.4;letter-spacing:0.06em;text-transform:uppercase;padding:3px 7px;border-radius:3px;">&#10003; Verified Developer</span>`

/** Numbered steps. Same look as emailCompactList (owner, 2026-11-23: "I like this design. Can you implement it"): one bordered box,
 *  small orange numbers, a bold lead-in and a short line each. Kept as its own name so older callers do not change. */
export function emailNumbered(items: { title: string; body: string }[]): string {
  return emailCompactList(items)
}

/** A compact numbered list in one bordered box: small orange numbers, a bold lead-in and one short line each. */
export function emailCompactList(items: { title: string; body: string }[]): string {
  const rows = items.map((it, i) => `
      <tr><td width="44" valign="top" style="width:28px;padding:11px 0 11px 16px;font-size:14px;font-weight:700;color:${ORANGE};${i ? `border-top:1px solid ${LINE};` : ''}">${i + 1}</td><td style="padding:11px 16px 11px 0;font-size:14px;line-height:1.55;color:${TEXT};${i ? `border-top:1px solid ${LINE};` : ''}"><strong style="color:${INK};">${it.title}${/[.!?:]$/.test(it.title) ? '' : '.'}</strong> ${it.body}</td></tr>`).join('')
  return `  <tr><td style="padding:10px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;table-layout:fixed;border:1px solid ${LINE};">${rows}</table></td></tr>`
}

/** Topic blocks with bullet points: a bold topic line, then short bullets (what we show, what we need). One box, thin dividers. */
export function emailBulletSections(items: { title: string; bullets: string[] }[]): string {
  const rows = items.map((it, i) => `
      <tr><td style="padding:13px 18px;${i ? `border-top:1px solid ${LINE};` : ''}font-size:14px;line-height:1.55;color:${TEXT};"><div style="margin:0 0 5px;font-size:15px;font-weight:700;color:${INK};"><span style="color:${ORANGE};">${i + 1}.</span>&nbsp; ${it.title}</div><ul style="margin:0;padding:0 0 0 18px;">${it.bullets.map((b) => `<li style="margin:0 0 3px;">${b}</li>`).join('')}</ul></td></tr>`).join('')
  return `  <tr><td style="padding:10px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};">${rows}</table></td></tr>`
}

/** A tinted panel with a heading and a body (used for the Verified Developer steps and "where buyers see it"). */
export function emailPanel(opts: { heading: string; bodyHtml: string; pill?: boolean; tint?: string; /** Left rule colour, orange by default (red for the weekly report's "buyers waiting" alert, owner 2026-12-22). */ rule?: string }): string {
  return `  <tr><td style="padding:14px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${opts.tint ?? '#faf7f2'};border:1px solid ${LINE};border-left:4px solid ${opts.rule ?? ORANGE};"><tr><td style="padding:20px 22px;">
    ${opts.pill ? `<div style="margin:0 0 12px;">${verifiedPill()}</div>` : ''}
    <div style="margin:0 0 10px;font-size:19px;font-weight:700;line-height:1.3;color:${INK};">${opts.heading}</div>
    <div style="font-size:14px;line-height:1.7;color:${TEXT};">${opts.bodyHtml}</div>
  </td></tr></table></td></tr>`
}

export const emailButton = (label: string, href: string, secondary?: { label: string; href: string }, color?: { bg: string; fg: string }) =>
  `  <tr><td align="center" style="padding:22px 32px 8px;"><a href="${esc(href)}" style="display:inline-block;background:${color?.bg ?? ORANGE};color:${color?.fg ?? INK};text-decoration:none;font-size:16px;font-weight:700;padding:15px 30px;">${label}</a>${secondary ? `<div style="margin-top:14px;font-size:13px;"><a href="${esc(secondary.href)}" style="color:${INK};">${secondary.label}</a></div>` : ''}</td></tr>`

export const emailSignoff = (extra = '') =>
  `  <tr><td style="padding:18px 32px 30px;font-size:15px;line-height:1.65;color:${TEXT};">${extra}<p style="margin:${extra ? '14px' : '0'} 0 0;">Warm regards,<br><strong>LankaNewHomes Team</strong></p></td></tr>`

/** WhatsApp green, so a "reply on WhatsApp" button stands apart from the orange action buttons (owner, 2026-10-18). */
export const WHATSAPP_BUTTON = { bg: '#25d366', fg: '#ffffff' }

/** A label / value table in a bordered, tinted card with the orange left rule. Values are HTML (already escaped by the caller). */
export function emailFacts(rows: [string, string][]): string {
  const body = rows.filter(([, v]) => v).map(([a, b]) => `<tr><td valign="top" style="padding:7px 0;font-size:14px;color:${MUTED};width:34%;border-top:1px solid ${LINE};">${a}</td><td valign="top" style="padding:7px 0;font-size:14px;color:${INK};font-weight:700;border-top:1px solid ${LINE};">${b}</td></tr>`).join('')
  return `  <tr><td style="padding:14px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-left:4px solid ${ORANGE};background:#faf7f2;"><tr><td style="padding:10px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${body}</table></td></tr></table></td></tr>`
}

/** Several buttons stacked, one on top of the other, each the full width (owner, 2026-11-23: "put one on top and other on bottom. Be
 *  constant"; side by side they wrapped onto two lines and came out different sizes on a phone). Each can have its own colour. */
export function emailButtonRow(buttons: { label: string; href: string; bg?: string; fg?: string }[]): string {
  const rows = buttons.map((b) => `<tr><td style="padding:0 0 10px;"><a href="${esc(b.href)}" style="display:block;background:${b.bg ?? ORANGE};color:${b.fg ?? INK};text-decoration:none;text-align:center;white-space:nowrap;font-size:16px;font-weight:700;padding:15px 20px;">${b.label}</a></td></tr>`).join('')
  return `  <tr><td style="padding:20px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>`
}

/** A section label (orange caps) above a group of listing cards, e.g. the saved search name or the developer name. */
export const emailSectionLabel = (label: string) =>
  `  <tr><td style="padding:26px 32px 8px;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${ORANGE};">${label}</td></tr>`

/** One listing as a bordered card: bold name, a muted line (city · price, or update lines), and a "View listing" link. `sponsored` tints it and adds a Sponsored tag. */
export function emailListingCard(opts: { name: string; href?: string | null; meta?: string; cta?: string; lines?: string[]; sponsored?: boolean; /** Small listing photo (116x90) at the left of the card (absolute https URL), linked to `href`. */ image?: string | null; imageAlt?: string; /** A bold price line under the muted line. */ price?: string; /** No orange rule on the left (newsletter cards, owner 2026-12-09). */ noAccent?: boolean; /** HTML shown under the text of the card, e.g. the Verified Developer badge. */ extra?: string }): string {
  const bg = opts.sponsored ? '#fef1e8' : '#ffffff'
  const tag = opts.sponsored ? `<div style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#c65a1e;">Featured</div>` : ''
  const lines = (opts.lines ?? []).map((l) => `<div style="margin:3px 0 0;font-size:13px;line-height:1.55;color:${TEXT};">&bull;&nbsp; ${l}</div>`).join('')
  return `  <tr><td style="padding:0 32px 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};${opts.noAccent ? '' : `border-left:4px solid ${ORANGE};`}background:${bg};"><tr>${opts.image ? `
    <td width="130" valign="top" style="width:130px;padding:14px 0 14px 14px;line-height:0;font-size:0;">${opts.href ? `<a href="${esc(opts.href)}" style="text-decoration:none;">` : ''}<img src="${esc(opts.image)}" alt="${esc(opts.imageAlt ?? '')}" width="116" height="90" style="display:block;width:116px;height:90px;object-fit:cover;border:0;background:${LINE};">${opts.href ? '</a>' : ''}</td>` : ''}
    <td valign="top" style="padding:16px 18px;">${tag}${opts.href ? `<a href="${esc(opts.href)}" style="font-size:17px;font-weight:700;line-height:1.3;color:${INK};text-decoration:none;">${opts.name}</a>` : `<span style="font-size:17px;font-weight:700;line-height:1.3;color:${INK};">${opts.name}</span>`}${opts.meta ? `<div style="margin:5px 0 0;font-size:14px;color:${MUTED};">${opts.meta}</div>` : ''}${opts.price ? `<div style="margin:6px 0 0;font-size:15px;font-weight:700;color:${INK};">${opts.price}</div>` : ''}${opts.extra ? `<div style="margin:10px 0 0;">${opts.extra}</div>` : ''}${lines}${opts.href ? `<div style="margin:10px 0 0;"><a href="${esc(opts.href)}" style="font-size:13px;font-weight:700;color:${INK};text-decoration:underline;">${opts.cta ?? 'View listing'} &rarr;</a></div>` : ''}</td>
  </tr></table></td></tr>`
}

/** Listing card laid out like the website's grid card (`.listing-grid-card`): photo on top (4:3, square corners), a small dark status pill on the photo,
 *  then name, price, and one muted line. Cards come two to a row, like the website's grid on a phone (owner, 2026-12-09: "show the cards just like you
 *  have on the website"). `name`, `price`, `line` and `badge` are already-escaped HTML. */
export type EmailSiteCard = { name: string; href?: string | null; image?: string | null; imageAlt?: string; badge?: string; price?: string; /** Developer, then location, then a facts row (e.g. "2-3 bd", "850 SqFt"), as on the website card. */ developer?: string; location?: string; facts?: string[]; line?: string }

/** The website's status badge for a label, colours and sizes as in globals.css ("Brand-sheet badges": .badge-st-*): 11px bold caps, 3px corners; Now selling green, Available (land) teal,
 *  Preconstruction lilac, Under construction pale, Move In soft green, Sold out grey, outlined for nearly sold out / completed, dark ink otherwise (owner, 2026-12-09: "i need the same badge"). */
export function emailStatusBadge(label: string): string {
  const s = label.trim().toLowerCase()
  let bg = '#1c1c20'
  let fg = '#ffffff'
  let border = ''
  if (s === 'sold out' || s === 'sold') { bg = '#5f6876' }
  else if (s === 'nearly sold out' || s === 'limited units' || s === 'last few units' || s === 'reserved') { bg = '#ffffff'; fg = '#1c1c20'; border = '1.5px solid #1c1c20' }
  else if (s === 'now selling') { bg = '#2e7d4f' }
  else if (s === 'available') { bg = '#0f766e' }
  else if (s === 'coming soon' || s === 'launching soon' || s === 'preconstruction' || s === 'pre-construction') { bg = '#f1ecf3'; fg = '#1c1c20' }
  else if (s === 'under construction' || s === 'nearly complete') { bg = '#f4efcf'; fg = '#1c1c20' }
  else if (s === 'completed' || s === 'complete' || s === 'ready') { bg = '#ffffff'; fg = '#1c1c20'; border = '1.5px solid #b9b6ae' }
  else if (s.startsWith('move in') || s.startsWith('move-in') || s === 'quick move-in') { bg = '#dfeae8'; fg = '#1c1c20' }
  const pad = border ? '5px 8px' : '6px 9px'
  return `<span style="display:inline-block;background:${bg};color:${fg};${border ? `border:${border};` : ''}font-size:11px;font-weight:700;letter-spacing:0.05em;line-height:13px;text-transform:uppercase;padding:${pad};border-radius:3px;">${label}</span>`
}

const siteCardCell = (c: EmailSiteCard | null): string => {
  if (!c) return '<td width="50%" style="width:50%;"></td>'
  const link = (inner: string, style = '') => (c.href ? `<a href="${esc(c.href)}" style="text-decoration:none;${style}">${inner}</a>` : inner)
  // Photo as the cell's background with the status pill on it, top left, like the website card; the cell keeps a grey fill if a mail app drops the picture.
  const pill = c.badge ? emailStatusBadge(c.badge) : '&nbsp;'
  const photo = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr><td${c.image ? ` background="${esc(c.image)}"` : ''} bgcolor="#ececea" valign="top" height="156" style="height:156px;background-color:#ececea;${c.image ? `background-image:url('${esc(c.image)}');background-size:cover;background-position:center;background-repeat:no-repeat;` : ''}">${link(`<div style="padding:8px;height:140px;line-height:14px;">${pill}</div>`)}</td></tr></table>`
  const facts = (c.facts ?? []).filter(Boolean).join(' <span style="color:#b9b8b2;">&nbsp;|&nbsp;</span> ')
  return `<td width="50%" valign="top" style="width:50%;padding:0 6px 12px;font-family:${CARD_FONT};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${LINE};table-layout:fixed;"><tr><td style="padding:0;">${photo}<div style="padding:0 12px 12px;">
    <div style="padding-top:10px;font-size:16px;line-height:20px;color:#1a1a1a;">${link(c.name, 'color:#1a1a1a;')}</div>
    ${c.price ? `<div style="margin-top:8px;font-size:13px;line-height:18px;color:#303030;">${c.price}</div>` : ''}
    ${c.developer ? `<div style="margin-top:6px;font-size:12px;line-height:20px;color:#303030;">${c.developer}</div>` : ''}
    ${c.location ? `<div style="margin-top:-2px;font-size:12px;line-height:20px;color:#303030;">${c.location}</div>` : ''}
    ${c.line ? `<div style="margin-top:2px;font-size:12px;line-height:18px;color:#303030;">${c.line}</div>` : ''}
    ${facts ? `<div style="margin-top:8px;font-size:12px;line-height:20px;color:#303030;">${facts}</div>` : ''}</div></td></tr></table></td>`
}

/** Two website-style cards per row; an odd last card leaves an empty half. One full table row (the caller adds the container padding). */
export function emailSiteCardGrid(cards: EmailSiteCard[]): string {
  const rows: string[] = []
  for (let i = 0; i < cards.length; i += 2) rows.push(`<tr>${siteCardCell(cards[i])}${siteCardCell(cards[i + 1] ?? null)}</tr>`)
  return `  <tr><td style="padding:0 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;">${rows.join('\n')}</table></td></tr>`
}

/** Article / guide card: wide photo on top, a small dark tag, a larger headline, the opening lines and a "Read" link. White card with a thin border and no orange rule,
 *  one per row (owner, 2026-12-09: "design it better for these Guides & articles"). `title`, `text`, `badge` and `cta` are already-escaped HTML. */
export function emailArticleCard(opts: { title: string; text?: string; href?: string | null; image?: string | null; imageAlt?: string; badge?: string; cta?: string }): string {
  const link = (inner: string, style = '') => (opts.href ? `<a href="${esc(opts.href)}" style="text-decoration:none;${style}">${inner}</a>` : inner)
  const photo = opts.image ? `<tr><td style="padding:0;line-height:0;font-size:0;">${link(`<img src="${esc(opts.image)}" alt="${esc(opts.imageAlt ?? '')}" width="520" style="display:block;width:100%;height:auto;border:0;background:#ececea;">`)}</td></tr>` : ''
  const badge = opts.badge ? `<div style="margin:0 0 10px;"><span style="display:inline-block;background:#141414;color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;padding:4px 8px;">${opts.badge}</span></div>` : ''
  return `  <tr><td style="padding:0 14px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid ${LINE};font-family:${CARD_FONT};">${photo}<tr><td style="padding:16px 18px 18px;">${badge}<div style="font-size:20px;font-weight:700;line-height:1.3;color:${INK};">${link(opts.title, `color:${INK};`)}</div>${opts.text ? `<div style="margin:8px 0 0;font-size:14px;line-height:1.6;color:${MUTED};">${opts.text}</div>` : ''}${opts.href ? `<div style="margin:12px 0 0;"><a href="${esc(opts.href)}" style="font-size:14px;font-weight:700;color:${INK};text-decoration:underline;">${opts.cta ?? 'Read more'} &rarr;</a></div>` : ''}</td></tr></table></td></tr>`
}

/** The small dark pill with the logo mark and the site address (from the Branding artifact's link tag), linked to the site. Dark box, so darkBg + lightOnDark. */
export const emailUrlPill = () =>
  `  <tr><td align="center" style="padding:6px 32px 8px;"><table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td bgcolor="#373737" style="${darkBg('#373737')}padding:7px 13px 7px 9px;border-radius:6px;"><a href="${SITE}" style="text-decoration:none;color:#ffffff;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td valign="middle" style="padding:0 9px 0 0;line-height:0;"><img src="${SITE}/brand/lankanewhomes-mark-on-white.png" width="20" height="20" alt="" style="display:block;border:0;width:20px;height:20px;"></td><td valign="middle" style="font-family:Archivo,Arial,Helvetica,sans-serif;font-size:14px;font-weight:400;line-height:20px;letter-spacing:0.14px;color:#ffffff;">${lightOnDark('lankanewhomes.com')}</td></tr></table></a></td></tr></table></td></tr>`

/** Plain team sign-off for buyer emails (no mailbox shown). */
export const emailTeamSignoff = () =>
  `  <tr><td style="padding:18px 32px 30px;font-size:15px;line-height:1.65;color:${TEXT};"><p style="margin:0;">Warm regards,<br><strong>LankaNewHomes Team</strong></p></td></tr>`

/** A row of big-number tiles under an orange top rule, each with a change line against the previous period (daily report, 2026-12-04). */
export function emailStatTiles(items: { label: string; value: number; before: number }[], compareLabel = 'vs the 24 hours before'): string {
  const change = (value: number, before: number) => {
    if (before === 0) return value > 0 ? `<span style="color:#1a6b2f;font-weight:700;">New</span> <span style="color:${MUTED};">${esc(compareLabel)}</span>` : `<span style="color:${MUTED};">No change</span>`
    const pct = Math.round(((value - before) / before) * 100)
    if (pct === 0) return `<span style="color:${MUTED};">Same ${esc(compareLabel)}</span>`
    return `<span style="color:${pct > 0 ? '#1a6b2f' : '#c0392b'};font-weight:700;">${pct > 0 ? '&#9650; +' : '&#9660; '}${pct}%</span> <span style="color:${MUTED};">${esc(compareLabel)}</span>`
  }
  const cells = items.map((t, idx) => `<td width="${Math.floor(100 / items.length)}%" valign="top" style="padding:16px 8px;background:#faf7f2;border:1px solid ${LINE};${idx ? 'border-left:0;' : ''}text-align:center;">
        <div style="font-size:28px;line-height:1.1;font-weight:700;color:${INK};">${t.value.toLocaleString('en-US')}</div>
        <div style="margin:6px 0;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${INK};">${esc(t.label)}</div>
        <div style="font-size:11px;line-height:1.4;">${change(t.value, t.before)}</div>
      </td>`).join('')
  return `  <tr><td style="padding:18px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-top:4px solid ${ORANGE};"><tr>${cells}</tr></table></td></tr>`
}

/** A small bordered data table: grey caps header row, thin lines. Cells are HTML (the caller escapes). */
export function emailDataTable(headers: { label: string; align?: 'left' | 'right' }[], rows: string[][]): string {
  const th = `padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};background:#faf7f2;border-bottom:1px solid ${LINE};`
  const td = `padding:10px 12px;font-size:14px;line-height:1.4;color:${INK};border-bottom:1px solid ${LINE};`
  const head = headers.map((h) => `<th align="${h.align ?? 'left'}" style="${th}">${esc(h.label)}</th>`).join('')
  const body = rows.map((r) => `<tr>${r.map((c, i) => `<td align="${headers[i]?.align ?? 'left'}" valign="top" style="${td}">${c}</td>`).join('')}</tr>`).join('')
  return `  <tr><td style="padding:0 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-bottom:0;"><tr>${head}</tr>${body}</table></td></tr>`
}
