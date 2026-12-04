# Where enquiries (leads) go

Owner decision, 2026-10-03.

- Default: an enquiry about a listing is emailed (and WhatsApped, when connected) to the listing's **developer** — the developer's Lead alerts email, then its Contact email, then its linked account's login email (`src/lib/lead-alerts.ts`).
- Exception: listings whose sales/marketing is handled by an agency go to the **agency**, not the developer. Each project has a "Leads go to" setting (Developer / Sales company / Marketing company). When it is set to a company, the alert goes to that company's contact email and the buyer's confirmation says it was sent to that company.
- Invoke (https://www.invoke.lk, Invoke (Pvt) Ltd, Nawala — a marketing and sales agency, not a developer): its marketed listings are set to **Marketing company** so leads reach Invoke's sales team. Developers named on those listings: Vyan Villas Ella — Provident Capital (Pvt) Ltd; Ru Residencies — Ru Isuru Homes (Pvt) Ltd; Araliya Breeze — Sandalwood Residencies; Elegant 16 / Ekroma Fortune — Ekrooma Realtors.
- Each listing's own sales email/phone/hours (e.g. Ru Residencies: Chapel Lane, Nugegoda · +94 773 711 444 · sales@ruresidencieslk.com · 9am–5pm) are stored in the listing's Contact group and shown on its contact card; they do not change where lead alerts go.
- Test routing still applies on top of all of this (non-production, test mode, admin/test buyer emails → test inbox): no trial enquiry reaches a real company.

## Copies of every enquiry (owner, 2026-10-13)

- Every enquiry goes to the **developer's** lead email, and a copy goes to the **listing's own contact email** when it differs (plus the developer's "CC on lead alerts" addresses). If an agency handles the listing ("Leads go to"), the agency is the main recipient and the developer is copied. Implemented in `sendLeadAlerts` (`src/lib/lead-alerts.ts`). Test routing still replaces all of this outside production.
- **Only the developer's email is used for accounts.** Sign-up, the Verified Developer badge, verification invites, outreach and follow-up to-dos go to the developer's own email and company domain, never to a listing's contact email. A listing email is just an extra place enquiries are copied.
- Safety net: `/api/cron/lead-alert-sweep` (every 10 minutes) emails any recent lead whose instant alert never went out.

## Leads are locked until the developer registers (owner, 2026-12-04)

- Owner: "send the emails to the developers when new leads come in. They will need to register to see the leads."
- A developer **with no linked account** (`developers.user` empty) still gets the instant alert and the 12 h / 48 h reminders, but the buyer's phone and email are masked in the email itself (HTML, text part, subject and the WhatsApp template), the Call / Email / WhatsApp reply buttons are gone, and a box "Register and get Verified to see this lead" shows the address to register with (the developer's lead / contact email) and a "Register to get your leads" button to `/developers/register` (UTM `utm_source=lead-alert`, `utm_campaign=locked-lead`, `utm_content=<developer slug>`). The buyer's name, message and listing stay visible.
- A registered developer (account linked) gets the normal alert. An agency that handles the sale ("Leads go to") is never locked. The owner's "you got a lead" notice keeps the full details.
- Code: `leadsLockedFor` / `lockedLeadFor` in `src/lib/lead-alerts.ts`, `lockedLeadRows` + `maskPhone` / `maskEmail` in `src/lib/lead-alert-email.ts`, the reminder in `src/lib/lead-reminder-email.ts`. Tests: `src/lib/lead-alert-email.test.ts`. Sample: design 25 in `scripts/send-all-test-emails.ts`.
- Kill switch: set `LEAD_ALERTS_LOCK=false` and every developer gets the full details again.
- The lead row's `alert_summary` ends with "(locked: developer not registered)" so Lead activity shows which alerts were locked.
