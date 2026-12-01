import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'messaging/alerts/digest-log-block': () => import('@/platform/messaging/alerts/digest-log-block/digest-log-block.stories'),
  'messaging/alerts/notification-preferences': () => import('@/platform/messaging/alerts/notification-preferences/notification-preferences.stories'),
  'messaging/alerts/push-notification': () => import('@/platform/messaging/alerts/push-notification/push-notification.stories'),
  'messaging/phone/install-prompt': () => import('@/platform/messaging/phone/install-prompt/install-prompt.stories'),
  'messaging/phone/push-permission': () => import('@/platform/messaging/phone/push-permission/push-permission.stories'),
  'messaging/triage/desk-row-actions': () => import('@/platform/messaging/triage/desk-row-actions/desk-row-actions.stories'),
  'messaging/triage/inbox-filters': () => import('@/platform/messaging/triage/inbox-filters/inbox-filters.stories'),
  'messaging/triage/inbox-item': () => import('@/platform/messaging/triage/inbox-item/inbox-item.stories'),
  'messaging/triage/on-duty-chip': () => import('@/platform/messaging/triage/on-duty-chip/on-duty-chip.stories'),
  'messaging/triage/reply-clock': () => import('@/platform/messaging/triage/reply-clock/reply-clock.stories'),
  'messaging/triage/snooze-menu': () => import('@/platform/messaging/triage/snooze-menu/snooze-menu.stories'),
}
