import { Stub } from '@/platform/core/feedback/stub'
import type { CreatorPeekProps, CreatorPeekSkeletonProps } from './creator-peek.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CreatorPeek(_props: CreatorPeekProps) {
  return <Stub name="CreatorPeek" size="panel" parts={['posts', 'face', 'name', 'figures', 'rates', 'bookings', 'owner', 'actions']} />
}
export function CreatorPeekSkeleton(_props: CreatorPeekSkeletonProps) {
  return <Stub name="CreatorPeekSkeleton" size="panel" parts={['posts', 'face', 'figures']} />
}
