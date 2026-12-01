import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'brand/reviewer/decision-bar': () => import('@/platform/brand/reviewer/decision-bar/decision-bar.stories'),
  'brand/reviewer/phone-reviewer': () => import('@/platform/brand/reviewer/phone-reviewer/phone-reviewer.stories'),
  'brand/reviewer/review-context-panel': () => import('@/platform/brand/reviewer/review-context-panel/review-context-panel.stories'),
  'brand/reviewer/reviewer': () => import('@/platform/brand/reviewer/reviewer/reviewer.stories'),
  'brand/reviewer/talk-to-us-action': () => import('@/platform/brand/reviewer/talk-to-us-action/talk-to-us-action.stories'),
}
