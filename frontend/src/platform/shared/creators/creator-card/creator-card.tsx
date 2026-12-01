import { Stub } from '@/platform/core/feedback/stub'
import type { CreatorCardProps, CreatorCardSkeletonProps } from './creator-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CreatorCard(_props: CreatorCardProps) {
  return <Stub name="CreatorCard" size="block" parts={['photo', 'figures', 'name', 'strip', 'band', 'price']} />
}
export function CreatorCardSkeleton(_props: CreatorCardSkeletonProps) {
  return <Stub name="CreatorCardSkeleton" size="block" parts={['photo', 'figures', 'strip']} />
}
