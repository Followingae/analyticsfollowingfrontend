import type { ColumnsState } from '@/platform/core/lists/list-state'

/** The columns of a table: which are shown and in which order, by drag, by keys and by a menu, and the density of the person's lists.
 *  A change applies at once and marks the view changed. A column the viewer's role may not see is not listed. */
export interface ViewMenuProps {
  /** Every column the viewer may have, in the table's own order. locked: the first column, which never leaves. */
  columns: readonly { id: string; header: string; locked?: boolean }[]
  state: ColumnsState
  onChange: (next: ColumnsState) => void
  /** Back to the columns of the view. */
  onReset: () => void
}
