-- 2026-12-09: LinkedIn joins Facebook, Instagram and TikTok as a platform on social-posts (the owner posts the reels on the LankaNewHomes LinkedIn company page too).
-- Idempotent: adding an existing enum value is skipped.
alter type payload.enum_social_posts_platform add value if not exists 'linkedin';
