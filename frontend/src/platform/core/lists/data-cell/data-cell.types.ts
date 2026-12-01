import type { Column } from '@/platform/core/lists/data-table'

/** One cell of a table, drawn from its column's kind and from nothing else, so two tables never draw one kind of value two ways:
 *  a name is a link with a peek, a number is tabular and right-aligned, an unknown value is a Dash that says what is not known,
 *  an amount is drawn for whoever sees its side. */
export interface DataCellProps<R> {
  column: Column<R>
  row: R
  /** The cell is its edit control now. */
  editing?: boolean
  /** Called when the control saved or was left. */
  onDone?: () => void
  /** Why its last save did not go. Stands on the cell. */
  error?: string | null
}
/** The plain text of a cell: what is copied, and what a screen reader hears. */
export type CellText = <R>(column: Column<R>, row: R) => string
