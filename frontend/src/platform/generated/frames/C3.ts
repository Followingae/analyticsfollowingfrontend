import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/data/activity-item': () => import('@/platform/core/data/activity-item/activity-item.stories'),
  'core/data/age': () => import('@/platform/core/data/age/age.stories'),
  'core/data/avatar-stack': () => import('@/platform/core/data/avatar-stack/avatar-stack.stories'),
  'core/data/avatar': () => import('@/platform/core/data/avatar/avatar.stories'),
  'core/data/entity-tile': () => import('@/platform/core/data/entity-tile/entity-tile.stories'),
  'core/data/key-value': () => import('@/platform/core/data/key-value/key-value.stories'),
  'core/data/person-chip': () => import('@/platform/core/data/person-chip/person-chip.stories'),
  'core/data/relative-time': () => import('@/platform/core/data/relative-time/relative-time.stories'),
  'core/data/timeline': () => import('@/platform/core/data/timeline/timeline.stories'),
  'core/data/user-text': () => import('@/platform/core/data/user-text/user-text.stories'),
  'core/links/app-link': () => import('@/platform/core/links/app-link/app-link.stories'),
  'core/links/entity-link': () => import('@/platform/core/links/entity-link/entity-link.stories'),
  'core/links/link-card': () => import('@/platform/core/links/link-card/link-card.stories'),
  'core/media/creator-photo': () => import('@/platform/core/media/creator-photo/creator-photo.stories'),
  'core/media/document': () => import('@/platform/core/media/document/document.stories'),
  'core/media/picture': () => import('@/platform/core/media/picture/picture.stories'),
  'core/media/video': () => import('@/platform/core/media/video/video.stories'),
  'core/media/zoom-pan': () => import('@/platform/core/media/zoom-pan/zoom-pan.stories'),
}
