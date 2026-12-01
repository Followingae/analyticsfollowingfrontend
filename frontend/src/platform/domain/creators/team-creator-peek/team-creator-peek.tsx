import { Stub } from '@/platform/core/feedback/stub'
import type { TeamCreatorPeekProps, TeamCreatorPeekSkeletonProps } from './team-creator-peek.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TeamCreatorPeek(_props: TeamCreatorPeekProps) {
  return <Stub name="TeamCreatorPeek" size="panel" parts={['posts', 'face', 'name', 'dot', 'figures', 'rates', 'bookings', 'owner', 'actions']} />
}
export function TeamCreatorPeekSkeleton(_props: TeamCreatorPeekSkeletonProps) {
  return <Stub name="TeamCreatorPeekSkeleton" size="panel" parts={['posts', 'face', 'figures']} />
}
