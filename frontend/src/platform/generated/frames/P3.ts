import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'primitives/calendar': () => import('@/platform/primitives/calendar/calendar.stories'),
  'primitives/collapsible': () => import('@/platform/primitives/collapsible/collapsible.stories'),
  'primitives/command': () => import('@/platform/primitives/command/command.stories'),
  'primitives/progress': () => import('@/platform/primitives/progress/progress.stories'),
  'primitives/scroll-area': () => import('@/platform/primitives/scroll-area/scroll-area.stories'),
  'primitives/separator': () => import('@/platform/primitives/separator/separator.stories'),
  'primitives/slot': () => import('@/platform/primitives/slot/slot.stories'),
  'primitives/store-image': () => import('@/platform/primitives/store-image/store-image.stories'),
  'primitives/visually-hidden': () => import('@/platform/primitives/visually-hidden/visually-hidden.stories'),
}
