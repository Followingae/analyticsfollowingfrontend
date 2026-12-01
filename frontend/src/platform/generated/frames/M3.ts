import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/logging/entry-chip': () => import('@/platform/messaging/logging/entry-chip/entry-chip.stories'),
  'messaging/logging/entry-history': () => import('@/platform/messaging/logging/entry-history/entry-history.stories'),
  'messaging/logging/entry-status-menu': () => import('@/platform/messaging/logging/entry-status-menu/entry-status-menu.stories'),
  'messaging/logging/label-chip': () => import('@/platform/messaging/logging/label-chip/label-chip.stories'),
  'messaging/logging/label-manager': () => import('@/platform/messaging/logging/label-manager/label-manager.stories'),
  'messaging/logging/label-picker': () => import('@/platform/messaging/logging/label-picker/label-picker.stories'),
  'messaging/logging/log-this-action': () => import('@/platform/messaging/logging/log-this-action/log-this-action.stories'),
  'messaging/logging/tag-chips': () => import('@/platform/messaging/logging/tag-chips/tag-chips.stories'),
}
