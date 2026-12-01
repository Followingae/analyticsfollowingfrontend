import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { ProposalColumnsOptions, ProposalRowProps, ProposalRowSkeletonProps, ProposalSummary } from './proposal-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ProposalRow(_props: ProposalRowProps) {
  return <Stub name="ProposalRow" size="row-2" parts={['client', 'name', 'label', 'state', 'creators', 'faces', 'totals', 'activity', 'owner']} />
}
export function ProposalRowSkeleton(_props: ProposalRowSkeletonProps) {
  return <Stub name="ProposalRowSkeleton" size="row-2" parts={['client', 'name', 'state']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(_o: ProposalColumnsOptions = {}): readonly Column<ProposalSummary>[] {
  return []
}
