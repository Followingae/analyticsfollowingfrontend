import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewItemCardProps, ReviewItemCardSkeletonProps } from './review-item-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewItemCard(_props: ReviewItemCardProps) {
  return <Stub name="ReviewItemCard" size="block" parts={['poster', 'shape', 'version', 'due', 'creator', 'deliverable']} />
}
export function ReviewItemCardSkeleton(_props: ReviewItemCardSkeletonProps) {
  return <Stub name="ReviewItemCardSkeleton" size="block" parts={['poster', 'creator']} />
}
