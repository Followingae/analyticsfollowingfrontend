import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { Booking, BookingColumnsOptions, BookingRowProps, BookingRowSkeletonProps } from './booking-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BookingRow(_props: BookingRowProps) {
  return <Stub name="BookingRow" size="row-2" parts={['creator', 'campaign', 'next action', 'stages', 'due', 'deliverables', 'money', 'chat', 'owner', 'button']} />
}
export function BookingRowSkeleton(_props: BookingRowSkeletonProps) {
  return <Stub name="BookingRowSkeleton" size="row-2" parts={['creator', 'next action']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(_o: BookingColumnsOptions = {}): readonly Column<Booking>[] {
  return []
}
