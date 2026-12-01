import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'primitives/number-roll': () => import('@/platform/primitives/number-roll/number-roll.stories'),
  'primitives/row-window': () => import('@/platform/primitives/row-window/row-window.stories'),
  'primitives/sortable': () => import('@/platform/primitives/sortable/sortable.stories'),
}
