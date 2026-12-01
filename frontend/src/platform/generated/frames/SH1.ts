import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'shared/creators/analytics-status': () => import('@/platform/shared/creators/analytics-status/analytics-status.stories'),
  'shared/creators/audience-summary': () => import('@/platform/shared/creators/audience-summary/audience-summary.stories'),
  'shared/creators/category-chips': () => import('@/platform/shared/creators/category-chips/category-chips.stories'),
  'shared/creators/creator-avatar': () => import('@/platform/shared/creators/creator-avatar/creator-avatar.stories'),
  'shared/creators/creator-card': () => import('@/platform/shared/creators/creator-card/creator-card.stories'),
  'shared/creators/creator-hero': () => import('@/platform/shared/creators/creator-hero/creator-hero.stories'),
  'shared/creators/creator-peek': () => import('@/platform/shared/creators/creator-peek/creator-peek.stories'),
  'shared/creators/identity': () => import('@/platform/shared/creators/identity/identity.stories'),
  'shared/creators/post-filmstrip': () => import('@/platform/shared/creators/post-filmstrip/post-filmstrip.stories'),
  'shared/creators/post-tile': () => import('@/platform/shared/creators/post-tile/post-tile.stories'),
  'shared/creators/size-band': () => import('@/platform/shared/creators/size-band/size-band.stories'),
}
