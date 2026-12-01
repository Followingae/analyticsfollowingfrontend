import type { MoneySide } from '@/platform/core/data/money'

export interface EditGridColumn {
  id: string
  header: string
  /** A grid track: "120px", "minmax(160px,1fr)". */
  width: string
  kind: 'text' | 'number' | 'choice' | 'money'
  /** choice: what can be chosen. */
  options?: readonly { value: string; label: string }[]
  /** money: its side. The column is not built at all for a viewer who does not see that side. */
  side?: Exclude<MoneySide, 'own'>
  /** May be left empty. */
  optional?: true
  /** Read, never typed in: what a row is matched by. */
  locked?: true
}
/** One row: its id and the text of each cell by column id. null: empty. */
export type EditGridRow = Readonly<Record<string, string | null>> & { readonly id: string }
/** A small grid a person types into, cell by cell, and pastes into from a sheet: the check step of an import, the table of a share.
 *  Arrows move, Enter edits, Tab goes on, a paste fills from the focused cell. What is wrong with a cell stands on that cell. */
export interface EditGridProps {
  /** What it is, for a screen reader: "Creators to import". */
  label: string
  columns: readonly EditGridColumn[]
  rows: readonly EditGridRow[]
  /** By row id, then column id: what is wrong, in words. */
  problems?: Readonly<Record<string, Readonly<Record<string, string>>>>
  onChange: (rowId: string, columnId: string, value: string | null) => void
  /** Rows and cells as they were copied from a sheet, and the cell the paste began at. Left out: a paste fills one cell. */
  onPaste?: (cells: readonly (readonly string[])[], at: { rowId: string; columnId: string }) => void
  onAdd?: () => void
  onRemove?: (rowId: string) => void
  /** Why nothing can be changed now. */
  blocked?: string | null
}
