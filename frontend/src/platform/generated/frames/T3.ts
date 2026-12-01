import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'templates/chase-list': () => import('@/platform/templates/chase-list/chase-list.stories'),
  'templates/decide-queue': () => import('@/platform/templates/decide-queue/decide-queue.stories'),
  'templates/inbox': () => import('@/platform/templates/inbox/inbox.stories'),
  'templates/room': () => import('@/platform/templates/room/room.stories'),
}
