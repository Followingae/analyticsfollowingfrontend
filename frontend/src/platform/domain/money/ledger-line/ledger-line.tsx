import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { LedgerEntry, LedgerLineProps, LedgerLineSkeletonProps } from './ledger-line.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LedgerLine(_props: LedgerLineProps) {
  return <Stub name="LedgerLine" size="row" parts={['direction', 'what', 'source', 'amount', 'balance']} />
}
export function LedgerLineSkeleton(_props: LedgerLineSkeletonProps) {
  return <Stub name="LedgerLineSkeleton" size="row" parts={['what', 'amount']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<LedgerEntry>[] {
  return []
}
