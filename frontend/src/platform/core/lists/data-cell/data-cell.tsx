import { Stub } from '@/platform/core/feedback/stub'
import type { CellText, DataCellProps } from './data-cell.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function DataCell<R>(_props: DataCellProps<R>) {
  return <Stub name="DataCell" size="text" parts={['value']} />
}
/** Not built yet: every cell reads as nothing. */
export const cellText: CellText = () => ''
