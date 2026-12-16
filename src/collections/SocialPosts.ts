import type { CollectionConfig } from 'payload'
import { adminOnly, hiddenUnlessAdmin, projectContentRead } from './access'

// Append-only log of every attempt to post a listing to Facebook /
// Instagram / TikTok (src/lib/social/publish.ts). `processing` rows are Instagram
// containers Meta is still encoding — the Social tab's "Check & publish"
// finishes them. `dry_run` rows are what would have been posted while the
// Meta credentials aren't configured yet.
export const SOCIAL_PLATFORMS = [
  { label: 'Facebook Page', value: 'facebook' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'LinkedIn', value: 'linkedin' },
] as const
export const SOCIAL_KINDS = [
  { label: 'Photo carousel', value: 'carousel' },
  { label: 'Reel / video', value: 'reel' },
  { label: 'Photo post', value: 'photo' },
  { label: 'Video', value: 'video' },
  { label: 'Story', value: 'story' },
  { label: 'Article link', value: 'article' },
] as const
export const SOCIAL_SOURCES = [
  { label: 'Published from LankaNewHomes', value: 'published_by_us' },
  { label: 'Imported from Instagram / Facebook', value: 'imported' },
  { label: 'Added by link', value: 'manual' },
] as const
export const SOCIAL_STATUSES = [
  { label: 'Published', value: 'published' },
  { label: 'Processing', value: 'processing' },
  { label: 'Failed', value: 'failed' },
  { label: 'Dry run', value: 'dry_run' },
  { label: 'Scheduled', value: 'scheduled' },
] as const

export const SocialPosts: CollectionConfig = {
  slug: 'social-posts',
  admin: {
    group: 'Marketing',
    useAsTitle: 'id',
    defaultColumns: ['project', 'platform', 'kind', 'status', 'permalink', 'postedAt'],
    hidden: hiddenUnlessAdmin,
  },
  // Admins see everything; a developer sees the posts about listings they manage (the unmatched ones stay admin-only).
  access: { read: projectContentRead, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    // Not required: imported posts that name no listing are kept here for an admin to assign.
    { name: 'project', type: 'relationship', relationTo: 'projects', index: true },
    // Set for posts about a land listing instead of a project; /links/land is built from these.
    { name: 'land', type: 'relationship', relationTo: 'lands', index: true, admin: { description: 'The land listing this post is about (leave empty for project posts).' } },
    // Set when the post was deleted on the platform itself. The record is kept (history, images) but hidden from /links.
    { name: 'removedAt', type: 'date', index: true, admin: { description: 'When the post was deleted on Instagram or Facebook. Leave empty while it is live.', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'platform', type: 'select', options: [...SOCIAL_PLATFORMS], required: true },
    { name: 'kind', type: 'select', options: [...SOCIAL_KINDS], required: true },
    { name: 'status', type: 'select', options: [...SOCIAL_STATUSES], required: true, admin: { components: { Cell: '@/components/payload/ListingCells#StatusCell' } } },
    { name: 'externalId', type: 'text', index: true, admin: { description: 'Post / video / media id on Meta.' } },
    { name: 'source', type: 'select', options: [...SOCIAL_SOURCES], defaultValue: 'published_by_us', index: true },
    { name: 'matchedBy', type: 'text', admin: { description: 'How the listing was found: link, name or hashtag in the caption.' } },
    // Where on the platform: empty = the Page / account feed itself; set = a group the post went to (owner 2026-12-15).
    { name: 'groupName', type: 'text', index: true, admin: { description: 'Name of the Facebook group the post went to. Leave empty for posts on the Page or account itself.' } },
    { name: 'groupUrl', type: 'text', admin: { description: 'Link to that group.' } },
    // Set when the post shares a blog article (kind 'article'); the card on /dashboard/social links to /blog/<slug>.
    { name: 'blogSlug', type: 'text', index: true, admin: { description: 'The blog article this post shares (the slug after /blog/).' } },
    { name: 'mediaUrl', type: 'text' },
    { name: 'thumbnailUrl', type: 'text' },
    { name: 'likes', type: 'number' },
    { name: 'comments', type: 'number' },
    { name: 'creationId', type: 'text', admin: { description: 'Instagram container id (until published).' } },
    { name: 'permalink', type: 'text' },
    { name: 'caption', type: 'textarea' },
    { name: 'error', type: 'text' },
    { name: 'triggeredBy', type: 'text', admin: { description: 'User email, or "auto-post".' } },
    { name: 'details', type: 'json', admin: { description: 'Media URLs sent (dry runs keep the whole would-be request here).' } },
    { name: 'scheduledFor', type: 'date', admin: { description: 'When a scheduled post goes out (checked every 5 minutes).', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'postedAt', type: 'date', admin: { components: { Cell: '@/components/payload/ListingCells#DateCell' } } },
  ],
}
