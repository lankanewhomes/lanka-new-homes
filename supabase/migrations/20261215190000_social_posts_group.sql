-- 2026-12-15: owner wants the backend to record where each post went, not only the platform: a Facebook group post stores the group's name and link (empty = the Page / account feed itself).
-- Idempotent, additive only. Payload fields group_name / group_url on payload.social_posts.
alter table payload.social_posts add column if not exists group_name varchar;
alter table payload.social_posts add column if not exists group_url varchar;
