import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/lists/bulk-bar': () => import('@/platform/core/lists/bulk-bar/bulk-bar.stories'),
  'core/lists/data-cell': () => import('@/platform/core/lists/data-cell/data-cell.stories'),
  'core/lists/data-table': () => import('@/platform/core/lists/data-table/data-table.stories'),
  'core/lists/edit-grid': () => import('@/platform/core/lists/edit-grid/edit-grid.stories'),
  'core/lists/load-more': () => import('@/platform/core/lists/load-more/load-more.stories'),
  'core/lists/row-menu': () => import('@/platform/core/lists/row-menu/row-menu.stories'),
  'core/overlays/context-menu': () => import('@/platform/core/overlays/context-menu/context-menu.stories'),
}
