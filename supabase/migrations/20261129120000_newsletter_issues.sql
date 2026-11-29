-- Weekly newsletter issues (Payload collection `newsletter-issues`, src/collections/NewsletterIssues.ts). One row per week: the
-- Thursday cron writes the draft, the owner approves it in /dashboard/newsletter, the send marks it sent. Payload-only, never public.
-- Created by hand (Payload's dev-mode push is off) to match what Payload expects. Idempotent.

do $$ begin
  create type payload.enum_newsletter_issues_status as enum ('draft', 'sent', 'skipped');
exception when duplicate_object then null; end $$;

create table if not exists payload.newsletter_issues (
  id serial primary key,
  week_of timestamptz not null,
  subject varchar not null,
  intro varchar,
  items jsonb,
  status payload.enum_newsletter_issues_status not null default 'draft',
  notice_sent_at timestamptz,
  test_sent_at timestamptz,
  sent_at timestamptz,
  sent_count numeric,
  failed_count numeric,
  failed_to varchar,
  notes varchar,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists newsletter_issues_week_of_idx on payload.newsletter_issues (week_of);
create index if not exists newsletter_issues_status_idx on payload.newsletter_issues (status);
create index if not exists newsletter_issues_updated_at_idx on payload.newsletter_issues (updated_at);
create index if not exists newsletter_issues_created_at_idx on payload.newsletter_issues (created_at);

-- Payload tracks which documents are open for editing per collection.
alter table payload.payload_locked_documents_rels add column if not exists newsletter_issues_id integer;
create index if not exists payload_locked_documents_rels_newsletter_issues_id_idx on payload.payload_locked_documents_rels (newsletter_issues_id);
do $$ begin
  alter table payload.payload_locked_documents_rels
    add constraint payload_locked_documents_rels_newsletter_issues_fk foreign key (newsletter_issues_id) references payload.newsletter_issues(id) on delete cascade;
exception when duplicate_object then null; end $$;
