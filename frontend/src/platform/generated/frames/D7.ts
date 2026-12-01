import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/deliver/casting-card': () => import('@/platform/domain/deliver/casting-card/casting-card.stories'),
  'domain/deliver/live-day-board': () => import('@/platform/domain/deliver/live-day-board/live-day-board.stories'),
  'domain/deliver/visit-row': () => import('@/platform/domain/deliver/visit-row/visit-row.stories'),
  'shared/visits/visit-pass': () => import('@/platform/shared/visits/visit-pass/visit-pass.stories'),
}
