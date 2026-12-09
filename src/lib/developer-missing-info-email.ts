import { emailButton, emailHero, emailPanel, emailPara, emailShell, emailSignoff, esc } from './email-layout'

// "Missing details" email for a developer with SEVERAL projects (owner, 2026-10-16: three or more projects = ONE combined email; one or
// two = a separate email each). Approved layout: a card per project (numbered tile, linked name, short bullets split into two columns),
// then one Verified Developer panel. Keep each project to a few plain bullets so it stays easy to read. Never sent automatically: the
// owner approves every send.

export type MissingInfoProject = { name: string; slug: string; items: string[] }

const INK = '#1c1c20'
const OR = '#f47b36'
const LINE = '#e4e2db'
const SITE = 'https://www.lankanewhomes.com'

const bullet = (t: string) => `<div style="padding:3px 0;font-size:14px;line-height:1.45;color:#2b2b29;"><span style="color:${OR};font-weight:700;">&bull;</span>&nbsp; ${esc(t)}</div>`

function card(p: MissingInfoProject, i: number): string {
  const half = Math.ceil(p.items.length / 2)
  return `<tr><td style="padding:0 0 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;table-layout:fixed;border:1px solid ${LINE};background:#ffffff;">
<tr><td width="44" valign="middle" style="width:28px;padding:11px 0 11px 16px;font-size:14px;font-weight:700;color:${OR};border-bottom:1px solid ${LINE};">${i + 1}</td>
<td valign="middle" style="padding:11px 16px 11px 0;border-bottom:1px solid ${LINE};"><a href="${SITE}/projects/${esc(p.slug)}" style="font-size:16px;font-weight:700;line-height:1.3;color:${INK};text-decoration:none;">${esc(p.name)}</a></td></tr>
<tr><td colspan="2" style="padding:6px 16px 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="50%" valign="top" style="padding:4px 8px 0 0;">${p.items.slice(0, half).map(bullet).join('')}</td><td width="50%" valign="top" style="padding:4px 0 0 12px;border-left:1px solid ${LINE};">${p.items.slice(half).map(bullet).join('')}</td></tr></table></td></tr>
</table></td></tr>`
}

/** Buyers waiting for a developer who has no account yet (owner, 2026-12-08: mention the missing details AND registration to see the leads). */
export type MissingInfoLeads = { count: number; waiting: number; since: string; registerEmail: string | null; registerUrl: string; loginUrl: string }

export function developerMissingInfoSubject(count: number, leads?: MissingInfoLeads): string {
  if (leads) return `${leads.count} ${leads.count === 1 ? 'buyer has' : 'buyers have'} asked about your projects: register to see them`
  return `${count} of your projects are live: a few quick details on each`
}

export function renderDeveloperMissingInfoHTML(input: { developerName: string; projects: MissingInfoProject[]; leads?: MissingInfoLeads }): string {
  const n = input.projects.length
  const l = input.leads
  const leadsBlock = l
    ? [
        emailPanel({
          heading: `Register to see your ${l.count === 1 ? 'lead' : `${l.count} leads`}`,
          pill: true,
          tint: '#f1fbfd',
          bodyHtml: `${l.count === 1 ? 'A buyer has' : `${l.count} buyers have`} asked about your projects since ${esc(l.since)}${l.waiting ? `, and ${l.waiting} ${l.waiting === 1 ? 'is' : 'are'} still waiting for a first reply` : ''}. Register to see each buyer's phone number and email. It is free, and it also gives you the Verified Developer badge on your company page and every listing.${l.registerEmail ? ` Register with <strong style="color:${INK};">${esc(l.registerEmail)}</strong> (an email on your own website), click the confirmation link, then log in.` : ''}`,
        }),
        emailButton('Register to see my leads', l.registerUrl, { label: 'Already registered? Log in', href: l.loginUrl }),
      ]
    : []
  const body = [
    emailHero(l ? 'Buyers are asking about your projects.' : `${n} of your projects are live. A few quick details on each.`, l ? 'Register to see them, and send us a few missing details.' : 'One short list per project. Reply to this email with the answers.'),
    emailPara(`Hello ${esc(input.developerName)} team, thank you for your projects on LankaNewHomes.${l ? '' : ` Here is what <span style="color:${OR};font-weight:700;">we still need</span>, project by project.`}`),
    ...leadsBlock,
    ...(l ? [emailPara(`<strong style="color:${INK};">A few details are still missing.</strong> Complete listings get more enquiries. Reply to this email with the answers, project by project.`)] : []),
    `  <tr><td style="padding:14px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${input.projects.map(card).join('')}</table></td></tr>`,
    ...(l
      ? []
      : [
          emailPanel({ heading: 'Get your Verified Developer badge', pill: true, tint: '#f1fbfd', bodyHtml: `Free, and it shows on your company page and every listing. Register at <a href="${SITE}/developers/register" style="color:#1c1c20;">lankanewhomes.com/developers/register</a> with an email on your own website, click the confirmation link, then log in.` }),
          emailButton('Register and get verified', `${SITE}/developers/register`),
        ]),
    emailSignoff(),
  ].join('\n')
  return emailShell({ preheader: l ? `${l.count} buyers asked about your projects. Register to see them.` : `${n} projects, a few quick details on each.`, title: 'Your projects on LankaNewHomes', body })
}
