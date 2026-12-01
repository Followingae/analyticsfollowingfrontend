import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { Participant, ParticipantRowProps, ParticipantRowSkeletonProps } from './participant-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ParticipantRow(_props: ParticipantRowProps) {
  return <Stub name="ParticipantRow" size="row-2" parts={['creator', 'date', 'state', 'fulfilment', 'delivered', 'thread', 'answers']} />
}
export function ParticipantRowSkeleton(_props: ParticipantRowSkeletonProps) {
  return <Stub name="ParticipantRowSkeleton" size="row-2" parts={['creator', 'state']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<Participant>[] {
  return []
}
