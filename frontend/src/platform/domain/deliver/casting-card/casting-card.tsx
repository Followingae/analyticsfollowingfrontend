import { Stub } from '@/platform/core/feedback/stub'
import type { CastingCardProps, CastingCardSkeletonProps } from './casting-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CastingCard(_props: CastingCardProps) {
  return <Stub name="CastingCard" size="block" parts={['client', 'name', 'event', 'funnel', 'state', 'spent', 'link']} />
}
export function CastingCardSkeleton(_props: CastingCardSkeletonProps) {
  return <Stub name="CastingCardSkeleton" size="block" parts={['client', 'name', 'funnel']} />
}
