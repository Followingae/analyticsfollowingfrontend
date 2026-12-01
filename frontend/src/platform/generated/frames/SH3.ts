import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'shared/review/change-request-composer': () => import('@/platform/shared/review/change-request-composer/change-request-composer.stories'),
  'shared/review/review-player': () => import('@/platform/shared/review/review-player/review-player.stories'),
  'shared/review/review-shape': () => import('@/platform/shared/review/review-shape/review-shape.stories'),
  'shared/review/timecode-pin': () => import('@/platform/shared/review/timecode-pin/timecode-pin.stories'),
  'shared/review/version-compare': () => import('@/platform/shared/review/version-compare/version-compare.stories'),
}
