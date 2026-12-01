import { Stub } from '@/platform/core/feedback/stub'
import type { ChaseGroupHeadProps, ReviewChaseListProps, ReviewChaseListSkeletonProps } from './review-chase-list.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewChaseList(_props: ReviewChaseListProps) {
  return <Stub name="ReviewChaseList" size="panel" parts={['group head', 'rows', 'last chase', 'actions']} />
}
export function ChaseGroupHead(_props: ChaseGroupHeadProps) {
  return <Stub name="ChaseGroupHead" size="row-2" parts={['tile', 'name', 'manager', 'figures', 'action']} />
}
export function ReviewChaseListSkeleton(_props: ReviewChaseListSkeletonProps) {
  return <Stub name="ReviewChaseListSkeleton" size="panel" parts={['group head', 'rows']} />
}
