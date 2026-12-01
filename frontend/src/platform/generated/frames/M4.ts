import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/threads/day-divider': () => import('@/platform/messaging/threads/day-divider/day-divider.stories'),
  'messaging/threads/deleted-mark': () => import('@/platform/messaging/threads/deleted-mark/deleted-mark.stories'),
  'messaging/threads/edited-mark': () => import('@/platform/messaging/threads/edited-mark/edited-mark.stories'),
  'messaging/threads/jump-to-latest': () => import('@/platform/messaging/threads/jump-to-latest/jump-to-latest.stories'),
  'messaging/threads/mention-picker': () => import('@/platform/messaging/threads/mention-picker/mention-picker.stories'),
  'messaging/threads/message-actions': () => import('@/platform/messaging/threads/message-actions/message-actions.stories'),
  'messaging/threads/message-list': () => import('@/platform/messaging/threads/message-list/message-list.stories'),
  'messaging/threads/message-row': () => import('@/platform/messaging/threads/message-row/message-row.stories'),
  'messaging/threads/reactions': () => import('@/platform/messaging/threads/reactions/reactions.stories'),
  'messaging/threads/read-marker': () => import('@/platform/messaging/threads/read-marker/read-marker.stories'),
  'messaging/threads/record-thread': () => import('@/platform/messaging/threads/record-thread/record-thread.stories'),
  'messaging/threads/record-unfurl': () => import('@/platform/messaging/threads/record-unfurl/record-unfurl.stories'),
  'messaging/threads/system-event': () => import('@/platform/messaging/threads/system-event/system-event.stories'),
  'messaging/threads/unread-marker': () => import('@/platform/messaging/threads/unread-marker/unread-marker.stories'),
}
