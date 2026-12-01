import { Stub } from '@/platform/core/feedback/stub'
import type { RateCardProps, RateCardSkeletonProps } from './rate-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function RateCard(_props: RateCardProps) {
  return <Stub name="RateCard" size="panel" parts={['tier', 'updated', 'deliverables', 'packages', 'barter']} />
}
export function RateCardSkeleton(_props: RateCardSkeletonProps) {
  return <Stub name="RateCardSkeleton" size="panel" parts={['rows']} />
}
