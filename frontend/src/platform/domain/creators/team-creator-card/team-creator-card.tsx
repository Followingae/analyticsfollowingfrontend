import { Stub } from '@/platform/core/feedback/stub'
import type { TeamCreatorCardProps, TeamCreatorCardSkeletonProps } from './team-creator-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TeamCreatorCard(_props: TeamCreatorCardProps) {
  return <Stub name="TeamCreatorCard" size="block" parts={['photo', 'figures', 'name', 'dot', 'source', 'strip', 'band', 'price', 'owner']} />
}
export function TeamCreatorCardSkeleton(_props: TeamCreatorCardSkeletonProps) {
  return <Stub name="TeamCreatorCardSkeleton" size="block" parts={['photo', 'figures', 'strip']} />
}
