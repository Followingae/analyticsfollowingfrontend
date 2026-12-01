import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { Casualty, CasualtyRowProps, CasualtyRowSkeletonProps } from './casualty-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CasualtyRow(_props: CasualtyRowProps) {
  return <Stub name="CasualtyRow" size="row-2" parts={['creator', 'campaign', 'ended by', 'notice', 'reason', 'consequence', 'seat']} />
}
export function CasualtyRowSkeleton(_props: CasualtyRowSkeletonProps) {
  return <Stub name="CasualtyRowSkeleton" size="row-2" parts={['creator', 'campaign']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<Casualty>[] {
  return []
}
