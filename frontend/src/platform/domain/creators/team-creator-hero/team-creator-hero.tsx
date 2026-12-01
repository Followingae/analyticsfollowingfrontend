import { Stub } from '@/platform/core/feedback/stub'
import type { TeamCreatorHeroProps, TeamCreatorHeroSkeletonProps } from './team-creator-hero.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TeamCreatorHero(_props: TeamCreatorHeroProps) {
  return <Stub name="TeamCreatorHero" size="panel" parts={['band', 'face', 'name', 'flags', 'source', 'figures', 'chip', 'owner', 'dot', 'actions']} />
}
export function TeamCreatorHeroSkeleton(_props: TeamCreatorHeroSkeletonProps) {
  return <Stub name="TeamCreatorHeroSkeleton" size="panel" parts={['band', 'face', 'figures']} />
}
