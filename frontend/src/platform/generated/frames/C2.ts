import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'core/data/change-diff': () => import('@/platform/core/data/change-diff/change-diff.stories'),
  'core/data/count-pill': () => import('@/platform/core/data/count-pill/count-pill.stories'),
  'core/data/dash': () => import('@/platform/core/data/dash/dash.stories'),
  'core/data/figure': () => import('@/platform/core/data/figure/figure.stories'),
  'core/data/icon-disc': () => import('@/platform/core/data/icon-disc/icon-disc.stories'),
  'core/data/metric-strip': () => import('@/platform/core/data/metric-strip/metric-strip.stories'),
  'core/data/metric-tile': () => import('@/platform/core/data/metric-tile/metric-tile.stories'),
  'core/data/money': () => import('@/platform/core/data/money/money.stories'),
  'core/data/number-roll': () => import('@/platform/core/data/number-roll/number-roll.stories'),
  'core/data/status-chip': () => import('@/platform/core/data/status-chip/status-chip.stories'),
  'core/data/tag': () => import('@/platform/core/data/tag/tag.stories'),
}
