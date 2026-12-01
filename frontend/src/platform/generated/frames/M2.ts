import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/logging/client-campaign-picker': () => import('@/platform/messaging/logging/client-campaign-picker/client-campaign-picker.stories'),
  'messaging/logging/kind-picker': () => import('@/platform/messaging/logging/kind-picker/kind-picker.stories'),
  'messaging/logging/owner-picker': () => import('@/platform/messaging/logging/owner-picker/owner-picker.stories'),
  'messaging/logging/quick-log': () => import('@/platform/messaging/logging/quick-log/quick-log.stories'),
  'messaging/logging/record-picker': () => import('@/platform/messaging/logging/record-picker/record-picker.stories'),
  'messaging/logging/source-tag': () => import('@/platform/messaging/logging/source-tag/source-tag.stories'),
  'messaging/phone/phone-log-tab': () => import('@/platform/messaging/phone/phone-log-tab/phone-log-tab.stories'),
}
