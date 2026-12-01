import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'templates/board': () => import('@/platform/templates/board/board.stories'),
  'templates/index-list': () => import('@/platform/templates/index-list/index-list.stories'),
  'templates/report': () => import('@/platform/templates/report/report.stories'),
}
