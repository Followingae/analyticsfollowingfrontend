import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'primitives/context-menu': () => import('@/platform/primitives/context-menu/context-menu.stories'),
  'primitives/dialog': () => import('@/platform/primitives/dialog/dialog.stories'),
  'primitives/drawer': () => import('@/platform/primitives/drawer/drawer.stories'),
  'primitives/dropdown-menu': () => import('@/platform/primitives/dropdown-menu/dropdown-menu.stories'),
  'primitives/hover-card': () => import('@/platform/primitives/hover-card/hover-card.stories'),
  'primitives/popover': () => import('@/platform/primitives/popover/popover.stories'),
  'primitives/sheet': () => import('@/platform/primitives/sheet/sheet.stories'),
  'primitives/toast-region': () => import('@/platform/primitives/toast-region/toast-region.stories'),
  'primitives/tooltip': () => import('@/platform/primitives/tooltip/tooltip.stories'),
}
