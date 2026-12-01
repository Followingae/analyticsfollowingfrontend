import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/charts/column-chart': () => import('@/platform/core/charts/column-chart/column-chart.stories'),
  'core/charts/mini-bar': () => import('@/platform/core/charts/mini-bar/mini-bar.stories'),
  'core/charts/palette': () => import('@/platform/core/charts/palette/palette.stories'),
  'core/charts/ring': () => import('@/platform/core/charts/ring/ring.stories'),
  'core/charts/scale-strip': () => import('@/platform/core/charts/scale-strip/scale-strip.stories'),
  'core/charts/sparkline': () => import('@/platform/core/charts/sparkline/sparkline.stories'),
  'core/charts/stage-bar': () => import('@/platform/core/charts/stage-bar/stage-bar.stories'),
  'core/charts/stage-rail': () => import('@/platform/core/charts/stage-rail/stage-rail.stories'),
  'core/feedback/done-moment': () => import('@/platform/core/feedback/done-moment/done-moment.stories'),
  'core/feedback/progress': () => import('@/platform/core/feedback/progress/progress.stories'),
}
