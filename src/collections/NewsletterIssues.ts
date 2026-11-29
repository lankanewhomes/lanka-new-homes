import type { CollectionConfig } from 'payload'
import { adminOnly } from './access'

// One row per weekly newsletter (owner, 2026-11-29: "you need to send weekly emails newsletter ... once I approve it, you send it").
// The Thursday cron (/api/cron/newsletter-draft) builds the week's draft from the listings and articles that went live that week and
// emails the owner a notice; nothing goes to subscribers until the owner approves it in /dashboard/newsletter (or tells Claude, who
// runs scripts/newsletter.ts send --apply). Payload-only, no Supabase mirror; the table is created by supabase/migrations (push is off).
export const NewsletterIssues: CollectionConfig = {
  slug: 'newsletter-issues',
  labels: { singular: 'Newsletter issue', plural: 'Newsletter issues' },
  defaultSort: '-weekOf',
  admin: { hidden: true, useAsTitle: 'subject', defaultColumns: ['weekOf', 'subject', 'status', 'sentAt', 'sentCount'] },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    // Monday 00:00 UTC of the week the issue belongs to. One issue per week.
    { name: 'weekOf', type: 'date', required: true, index: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    // NewsletterItem[] (src/lib/newsletter-email.ts): title, text, href, cta. Rebuilt by the cron while the issue is still a draft.
    { name: 'items', type: 'json' },
    { name: 'status', type: 'select', required: true, defaultValue: 'draft', index: true, options: [
      { label: 'Draft (waiting for approval)', value: 'draft' },
      { label: 'Sent', value: 'sent' },
      { label: 'Skipped (not sent this week)', value: 'skipped' },
    ] },
    // When the "ready to approve" notice went to the owner, so a second cron run does not send it twice.
    { name: 'noticeSentAt', type: 'date' },
    { name: 'testSentAt', type: 'date' },
    { name: 'sentAt', type: 'date' },
    { name: 'sentCount', type: 'number' },
    { name: 'failedCount', type: 'number' },
    { name: 'failedTo', type: 'textarea', admin: { description: 'Addresses the send failed for, one per line, with the error.' } },
    { name: 'notes', type: 'textarea' },
  ],
}
