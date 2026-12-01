import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { VisitLine, VisitRowProps, VisitRowSkeletonProps } from './visit-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function VisitRow(_props: VisitRowProps) {
  return <Stub name="VisitRow" size="row-2" parts={['time', 'creator', 'venue', 'state', 'recorded by', 'action']} />
}
export function VisitRowSkeleton(_props: VisitRowSkeletonProps) {
  return <Stub name="VisitRowSkeleton" size="row-2" parts={['time', 'creator']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<VisitLine>[] {
  return []
}
