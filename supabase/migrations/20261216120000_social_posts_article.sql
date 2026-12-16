-- 2026-12-16: social-posts can record a blog article shared on a platform (owner: "also on the backend have these data, e.g. where did you post, which platform, group").
--  kind 'article' = a link post that shares a blog article; blog_slug = which article (/blog/<slug>).
-- Where it went (Page, group name, group link) is already recorded by group_name / group_url (migration of 2026-12-15).
-- Idempotent and backward compatible: the new column is nullable.
alter type payload.enum_social_posts_kind add value if not exists 'article';
alter table payload.social_posts add column if not exists blog_slug varchar;
create index if not exists social_posts_blog_slug_idx on payload.social_posts (blog_slug);
