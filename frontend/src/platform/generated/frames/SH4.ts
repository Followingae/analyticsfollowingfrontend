import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'shared/briefs/brief-review': () => import('@/platform/shared/briefs/brief-review/brief-review.stories'),
  'shared/briefs/brief-status-chip': () => import('@/platform/shared/briefs/brief-status-chip/brief-status-chip.stories'),
  'shared/briefs/brief-status-timeline': () => import('@/platform/shared/briefs/brief-status-timeline/brief-status-timeline.stories'),
  'shared/review/brief-checklist': () => import('@/platform/shared/review/brief-checklist/brief-checklist.stories'),
  'shared/review/caption-block': () => import('@/platform/shared/review/caption-block/caption-block.stories'),
  'shared/review/deemed-approved-badge': () => import('@/platform/shared/review/deemed-approved-badge/deemed-approved-badge.stories'),
  'shared/review/deliverable-checklist': () => import('@/platform/shared/review/deliverable-checklist/deliverable-checklist.stories'),
  'shared/review/edit-rounds-chip': () => import('@/platform/shared/review/edit-rounds-chip/edit-rounds-chip.stories'),
  'shared/review/review-due-chip': () => import('@/platform/shared/review/review-due-chip/review-due-chip.stories'),
  'shared/review/review-item-card': () => import('@/platform/shared/review/review-item-card/review-item-card.stories'),
  'shared/review/review-timeline': () => import('@/platform/shared/review/review-timeline/review-timeline.stories'),
  'shared/review/review-window-countdown': () => import('@/platform/shared/review/review-window-countdown/review-window-countdown.stories'),
}
