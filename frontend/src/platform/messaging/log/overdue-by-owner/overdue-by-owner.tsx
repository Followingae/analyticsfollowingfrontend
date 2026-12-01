import { Stub } from '@/platform/core/feedback/stub'
import type { OverdueByOwnerProps, OverdueByOwnerSkeletonProps, OverdueGroupHeadProps } from './overdue-by-owner.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function OverdueByOwner(_props: OverdueByOwnerProps) {
  return <Stub name="OverdueByOwner" size="panel" parts={['groups', 'rows', 'nudge']} />
}
export function OverdueGroupHead(_props: OverdueGroupHeadProps) {
  return <Stub name="OverdueGroupHead" size="row-2" parts={['face', 'name', 'role', 'count', 'oldest', 'action']} />
}
export function OverdueByOwnerSkeleton(_props: OverdueByOwnerSkeletonProps) {
  return <Stub name="OverdueByOwnerSkeleton" size="panel" parts={['groups']} />
}
