import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/lists/filter-bar': () => import('@/platform/core/lists/filter-bar/filter-bar.stories'),
  'core/lists/list-group': () => import('@/platform/core/lists/list-group/list-group.stories'),
  'core/lists/list-row': () => import('@/platform/core/lists/list-row/list-row.stories'),
  'core/lists/list-state': () => import('@/platform/core/lists/list-state/list-state.stories'),
  'core/lists/live-marker': () => import('@/platform/core/lists/live-marker/live-marker.stories'),
  'core/lists/no-matches': () => import('@/platform/core/lists/no-matches/no-matches.stories'),
  'core/lists/queue-clear': () => import('@/platform/core/lists/queue-clear/queue-clear.stories'),
  'core/lists/saved-views': () => import('@/platform/core/lists/saved-views/saved-views.stories'),
  'core/lists/search-field': () => import('@/platform/core/lists/search-field/search-field.stories'),
  'core/lists/segmented': () => import('@/platform/core/lists/segmented/segmented.stories'),
  'core/lists/sortable': () => import('@/platform/core/lists/sortable/sortable.stories'),
  'core/lists/stable-rows': () => import('@/platform/core/lists/stable-rows/stable-rows.stories'),
  'core/lists/swipe': () => import('@/platform/core/lists/swipe/swipe.stories'),
  'core/lists/tabs': () => import('@/platform/core/lists/tabs/tabs.stories'),
  'core/lists/view-menu': () => import('@/platform/core/lists/view-menu/view-menu.stories'),
}
