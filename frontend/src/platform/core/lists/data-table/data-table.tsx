import { Stub } from '@/platform/core/feedback/stub'
import type { DataTableProps, DataTableSkeletonProps, RowBase } from './data-table.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DataTable<R extends RowBase>(_props: DataTableProps<R>) {
  return <Stub name="DataTable" size="panel" parts={['head', 'rows', 'row menu', 'showing n of m']} />
}
export function DataTableSkeleton(_props: DataTableSkeletonProps) {
  return <Stub name="DataTableSkeleton" size="panel" parts={['head', '12 rows']} />
}
