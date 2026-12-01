import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/feedback/error-state': () => import('@/platform/core/feedback/error-state/error-state.stories'),
  'core/feedback/inline-alert': () => import('@/platform/core/feedback/inline-alert/inline-alert.stories'),
  'core/feedback/read-state': () => import('@/platform/core/feedback/read-state/read-state.stories'),
  'core/feedback/skeleton': () => import('@/platform/core/feedback/skeleton/skeleton.stories'),
  'core/feedback/toast': () => import('@/platform/core/feedback/toast/toast.stories'),
  'core/overlays/confirm': () => import('@/platform/core/overlays/confirm/confirm.stories'),
  'core/overlays/dialog': () => import('@/platform/core/overlays/dialog/dialog.stories'),
  'core/overlays/disclosure': () => import('@/platform/core/overlays/disclosure/disclosure.stories'),
  'core/overlays/dropdown-menu': () => import('@/platform/core/overlays/dropdown-menu/dropdown-menu.stories'),
  'core/overlays/lightbox': () => import('@/platform/core/overlays/lightbox/lightbox.stories'),
  'core/overlays/peek': () => import('@/platform/core/overlays/peek/peek.stories'),
  'core/overlays/popover': () => import('@/platform/core/overlays/popover/popover.stories'),
  'core/overlays/record-sheet': () => import('@/platform/core/overlays/record-sheet/record-sheet.stories'),
}
