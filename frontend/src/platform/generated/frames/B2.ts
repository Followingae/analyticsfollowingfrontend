import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'brand/briefs/my-briefs-list': () => import('@/platform/brand/briefs/my-briefs-list/my-briefs-list.stories'),
  'brand/briefs/new-brief-entry': () => import('@/platform/brand/briefs/new-brief-entry/new-brief-entry.stories'),
  'brand/queues/brand-home-review-block': () => import('@/platform/brand/queues/brand-home-review-block/brand-home-review-block.stories'),
  'brand/queues/brand-review-queue': () => import('@/platform/brand/queues/brand-review-queue/brand-review-queue.stories'),
  'brand/queues/campaign-review-tab': () => import('@/platform/brand/queues/campaign-review-tab/campaign-review-tab.stories'),
  'brand/queues/merchant-review-tile': () => import('@/platform/brand/queues/merchant-review-tile/merchant-review-tile.stories'),
  'brand/queues/review-email': () => import('@/platform/brand/queues/review-email/review-email.stories'),
  'brand/queues/review-empty-caught-up': () => import('@/platform/brand/queues/review-empty-caught-up/review-empty-caught-up.stories'),
}
