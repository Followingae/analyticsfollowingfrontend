import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'shared/alerts/badge-count': () => import('@/platform/shared/alerts/badge-count/badge-count.stories'),
  'shared/alerts/notification-center': () => import('@/platform/shared/alerts/notification-center/notification-center.stories'),
  'shared/alerts/notification-item': () => import('@/platform/shared/alerts/notification-item/notification-item.stories'),
  'shared/writing/attachment-tile': () => import('@/platform/shared/writing/attachment-tile/attachment-tile.stories'),
  'shared/writing/composer': () => import('@/platform/shared/writing/composer/composer.stories'),
  'shared/writing/draft-indicator': () => import('@/platform/shared/writing/draft-indicator/draft-indicator.stories'),
  'shared/writing/due-time-field': () => import('@/platform/shared/writing/due-time-field/due-time-field.stories'),
  'shared/writing/offline-banner': () => import('@/platform/shared/writing/offline-banner/offline-banner.stories'),
  'shared/writing/quoted-original': () => import('@/platform/shared/writing/quoted-original/quoted-original.stories'),
}
