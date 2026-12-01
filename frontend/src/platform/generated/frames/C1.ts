import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/actions/button-group': () => import('@/platform/core/actions/button-group/button-group.stories'),
  'core/actions/button': () => import('@/platform/core/actions/button/button.stories'),
  'core/actions/kbd': () => import('@/platform/core/actions/kbd/kbd.stories'),
  'core/actions/next-action-button': () => import('@/platform/core/actions/next-action-button/next-action-button.stories'),
  'core/feedback/spinner': () => import('@/platform/core/feedback/spinner/spinner.stories'),
  'core/overlays/info-dot': () => import('@/platform/core/overlays/info-dot/info-dot.stories'),
  'core/overlays/tooltip': () => import('@/platform/core/overlays/tooltip/tooltip.stories'),
  'core/page/divider': () => import('@/platform/core/page/divider/divider.stories'),
  'core/page/grid': () => import('@/platform/core/page/grid/grid.stories'),
  'core/page/landmark': () => import('@/platform/core/page/landmark/landmark.stories'),
  'core/page/panel': () => import('@/platform/core/page/panel/panel.stories'),
  'core/page/place': () => import('@/platform/core/page/place/place.stories'),
  'core/page/section-header': () => import('@/platform/core/page/section-header/section-header.stories'),
  'core/page/stack': () => import('@/platform/core/page/stack/stack.stories'),
}
