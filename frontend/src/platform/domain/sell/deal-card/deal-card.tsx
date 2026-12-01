import { Stub } from '@/platform/core/feedback/stub'
import type { DealCardProps, DealCardSkeletonProps } from './deal-card.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DealCard(_props: DealCardProps) {
  return <Stub name="DealCard" size="tile" parts={['brand', 'title', 'value', 'next step', 'owner', 'age']} />
}
export function DealCardSkeleton(_props: DealCardSkeletonProps) {
  return <Stub name="DealCardSkeleton" size="tile" parts={['brand', 'title']} />
}
