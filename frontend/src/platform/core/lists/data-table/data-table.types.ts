import type { ReactNode } from 'react'
import type { Allowed, Viewer } from '@/platform/access/viewer'
import type { ColumnsState, Selection, Sort } from '@/platform/core/lists/list-state'
import type { Many, Presses } from '@/platform/data/act'
import type { List } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { StateMap } from '@/platform/state/define'
import type { VerbId } from '@/platform/state/verb'

export interface RowBase extends Allowed { id: string }
interface Base<R> {
  id: string
  header: string
  /** A grid track: "120px", "minmax(200px,2fr)". */
  width: string
  /** Where the value goes when the row becomes a two-line card under 48rem. */
  phone: 'title' | 'meta' | 'figure' | 'status' | 'hidden'
  /** Who leaves first between 48 and 80rem: 3, then 2, then 1. The first column never leaves. */
  priority?: 1 | 2 | 3
  /** 'server' goes through the address; a function sorts what is loaded, and only when everything is loaded. null is unknown and stays last both ways. */
  sort?: 'server' | ((row: R) => string | number | null)
  /** Not built at all for a viewer it answers false for, and its sort is dropped from the address. Money columns set their own. */
  gate?: (v: Viewer) => boolean
  defaultHidden?: true
  /** The cell becomes this control on Enter or F2, saves on Enter or blur, Escape leaves. */
  edit?: (row: R, done: () => void) => ReactNode
}
/** Declared as data: the table draws every kind one way, knows its plain text for copying and screen readers, and draws Dash with "what" when a value is unknown. */
export type Column<R> =
  | (Base<R> & { kind: 'entity'; of: (row: R) => EntityRef & { meta?: string | null } })
  | (Base<R> & { kind: 'text'; of: (row: R) => string | null; what: string })
  | (Base<R> & { kind: 'figure'; of: (row: R) => number | null; format: 'count' | 'percent' | 'engagement' | 'duration'; what: string })
  | (Base<R> & { kind: 'money'; side: 'cost' | 'sell' | 'margin' | 'payout' | 'own'; of: (row: R) => number | null | undefined; what: string })
  | (Base<R> & { kind: 'status'; map: StateMap; of: (row: R) => { state: string | null; late?: boolean; since?: string | null } })
  | (Base<R> & { kind: 'person'; of: (row: R) => EntityRef | null; assign?: (row: R, personId: string) => void })
  | (Base<R> & { kind: 'date'; mode: 'past' | 'due' | 'day'; of: (row: R) => string | null; what: string })
  | (Base<R> & { kind: 'age'; of: (row: R) => { since: string | null; due?: string | null } })
  | (Base<R> & { kind: 'tags'; of: (row: R) => readonly string[] })
  | (Base<R> & { kind: 'progress'; of: (row: R) => { value: number; max: number } | null })
  | (Base<R> & { kind: 'check'; of: (row: R) => boolean | null; what: string })
  | (Base<R> & { kind: 'custom'; of: (row: R) => ReactNode; text: (row: R) => string })

export interface DataTableProps<R extends RowBase> {
  /** What a screen reader calls the grid, and the words of every count. */
  label: string
  noun: { one: string; many: string }
  list: List<R>
  /** With row below they only say what is copied and read out. */
  columns: readonly Column<R>[]
  /** The row's own address: the first cell is a real link, so a new tab and a middle click work. */
  href: (row: R) => string
  onOpen: (row: R) => void
  peek?: (row: R) => EntityRef
  sorts: readonly Sort[]
  onSorts: (s: readonly Sort[]) => void
  columnsState: ColumnsState
  onColumns: (c: ColumnsState) => void
  /** In menu order. At most two of them also stand on the row, and only on queues. */
  verbs: readonly VerbId[]
  inline?: readonly [VerbId] | readonly [VerbId, VerbId]
  onVerb: (verb: VerbId, row: R) => void
  /** useAct().on, several joined with joinPresses: the pressed label and the error of each row, on that row. */
  presses?: Presses
  selection?: Selection & { verbs: readonly VerbId[]; summary?: (rows: readonly R[]) => ReactNode }
  /** Several rows at once. One request, one question, one receipt (defineBulk). Never a loop over onVerb. */
  onBulk?: (verb: VerbId, what: Many) => void
  group?: { by: (row: R) => string; label: (key: string, count: number) => ReactNode; /** Where rows can be chosen: a box in the header that chooses, or lets go of, the rows of the group that are here. */ choose?: true }
  /** Draws the same rows as tiles. The choice is in the address. */
  tile?: (row: R, p: { selected: boolean; focused: boolean; index: number }) => ReactNode
  /** A list that is one two-line row and no columns: the Log, Today, a record's thread of things. */
  row?: (row: R, p: { selected: boolean; focused: boolean }) => ReactNode
  /** Two-line rows, for lists led by a face. */
  tall?: true
  /** Inside a record tab: no panel, the head does not stick. */
  embedded?: true
  filtered: boolean
  onClearFilters: () => void
}
/** The only way a table gets a money column, so cost, sell, margin and payout appear by role and never as a blank, and cannot be sorted by whoever does not see them. */
export const moneyColumn = <R>(side: 'cost' | 'sell' | 'margin' | 'payout', of: (row: R) => number | null | undefined, o: { id?: string; header?: string; width?: string; priority?: 1 | 2 | 3 } = {}): Column<R> => ({
  kind: 'money', id: o.id ?? side, side, of, header: o.header ?? { cost: 'Cost', sell: 'Sell', margin: 'Margin', payout: 'Payout' }[side], width: o.width ?? '120px', phone: 'figure', priority: o.priority ?? 1, sort: 'server', what: `${side} not set`, gate: (v) => v.money[side],
})
/** The table while its first page is read: the head as text and rows of the real widths. columns: the grid tracks of the columns that will stand there. */
export interface DataTableSkeletonProps { columns: readonly string[]; rows?: number; tall?: true; embedded?: true }
