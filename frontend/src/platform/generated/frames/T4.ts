import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'templates/calendar': () => import('@/platform/templates/calendar/calendar.stories'),
  'templates/document': () => import('@/platform/templates/document/document.stories'),
  'templates/home': () => import('@/platform/templates/home/home.stories'),
  'templates/settings': () => import('@/platform/templates/settings/settings.stories'),
}
