import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { CreatorPaymentGroupProps, CreatorPaymentRowProps, CreatorPaymentRowSkeletonProps, Payable } from './creator-payment-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function CreatorPaymentRow(_props: CreatorPaymentRowProps) {
  return <Stub name="CreatorPaymentRow" size="row-2" parts={['creator', 'campaign', 'deliverables', 'agreed', 'paid', 'due', 'state', 'blocked']} />
}
export function CreatorPaymentGroup(_props: CreatorPaymentGroupProps) {
  return <Stub name="CreatorPaymentGroup" size="row" parts={['creator', 'owed']} />
}
export function CreatorPaymentRowSkeleton(_props: CreatorPaymentRowSkeletonProps) {
  return <Stub name="CreatorPaymentRowSkeleton" size="row-2" parts={['creator', 'campaign']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<Payable>[] {
  return []
}
