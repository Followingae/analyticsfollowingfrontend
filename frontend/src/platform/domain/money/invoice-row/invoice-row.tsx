import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { Invoice, InvoiceRowProps, InvoiceRowSkeletonProps } from './invoice-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InvoiceRow(_props: InvoiceRowProps) {
  return <Stub name="InvoiceRow" size="row-2" parts={['number', 'client', 'about', 'issued', 'due', 'amount', 'paid', 'state', 'books']} />
}
export function InvoiceRowSkeleton(_props: InvoiceRowSkeletonProps) {
  return <Stub name="InvoiceRowSkeleton" size="row-2" parts={['number', 'client']} />
}
/** The same facts as columns, for a table. Not built yet: none. */
export function columns(): readonly Column<Invoice>[] {
  return []
}
