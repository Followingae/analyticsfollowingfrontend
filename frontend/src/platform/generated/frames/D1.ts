import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'domain/creators/creator-flags': () => import('@/platform/domain/creators/creator-flags/creator-flags.stories'),
  'domain/creators/reliability-dot': () => import('@/platform/domain/creators/reliability-dot/reliability-dot.stories'),
  'domain/creators/reliability-panel': () => import('@/platform/domain/creators/reliability-panel/reliability-panel.stories'),
  'domain/creators/source-badge': () => import('@/platform/domain/creators/source-badge/source-badge.stories'),
  'domain/creators/team-creator-card': () => import('@/platform/domain/creators/team-creator-card/team-creator-card.stories'),
  'domain/creators/team-creator-hero': () => import('@/platform/domain/creators/team-creator-hero/team-creator-hero.stories'),
  'domain/creators/team-creator-peek': () => import('@/platform/domain/creators/team-creator-peek/team-creator-peek.stories'),
  'domain/deliver/casualty-row': () => import('@/platform/domain/deliver/casualty-row/casualty-row.stories'),
}
