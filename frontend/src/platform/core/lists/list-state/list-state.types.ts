import type { Viewer } from '@/platform/access/viewer'
import type { Act, Together } from '@/platform/data/act'
import type { ListQuery } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

export interface ViewDef { id: string; label: string; count?: number | null; own: boolean; shared?: true; /** A queue a person must know is clear: its empty list may say so. */ queue?: true; /** This view is a page of its own: choosing it goes there. */ href?: string }
export interface Preset { id: string; label: string; count?: number | null; set: Readonly<Record<string, string | null>> }
interface FilterBase { key: string; label: string; /** Not offered, and dropped from the address, for a viewer it answers false for. The server refuses the key as well. */ gate?: (v: Viewer) => boolean }
export type FilterDef = FilterBase & (
  | { kind: 'choice' | 'choices'; options: readonly { value: string; label: string; count?: number }[] }
  | { kind: 'person' | 'switch' | 'range' }
  | { kind: 'entity'; kinds: readonly EntityRef['kind'][] }
  /** UAE days, from and to, both inside: key=2026-12-01..2026-12-07, or one end. */
  | { kind: 'dates' }
  | { kind: 'money'; side: 'cost' | 'sell' | 'margin' | 'payout' })
/** The only money filter there is, so nobody can narrow a list by a price they may not see. */
export const moneyFilter = (side: 'cost' | 'sell' | 'margin' | 'payout', key: string, label: string): FilterDef => ({ kind: 'money', side, key, label, gate: (v) => v.money[side] })
export interface Sort { id: string; desc: boolean }
export interface ColumnsState { order: readonly string[]; hidden: readonly string[]; widths: Readonly<Record<string, number>> }
export interface Selection { ids: ReadonlySet<string>; /** Everything that matches the filters, loaded or not. The action then sends the filter. Never true while the rows belong to the filter before. */ all: boolean; onChange: (next: { ids: ReadonlySet<string>; all: boolean }) => void }
/** One of these per screen, made by the screen and given to its template. The template never makes its own, so the address, the sort and the selection exist once. */
export interface ListState {
  /** view, q, sort and one key per filter: the argument of the area's list. Two renders of one address give the same object. */
  query: ListQuery
  view: string
  q: string
  /** At most two. The first click sorts, Shift and a click adds the second. */
  sorts: readonly Sort[]
  setSorts: (s: readonly Sort[]) => void
  filtered: boolean
  shape: 'table' | 'grid'
  columns: ColumnsState
  setColumns: (c: ColumnsState) => void
  /** Typing and filters replace the address, opening pushes it, so Back closes. Keys of somebody else are kept. */
  set: (patch: Readonly<Record<string, string | readonly string[] | null>>) => void
  clear: () => void
  /** The list's own sheet (?id=), or a sheet of any other kind (?open=kind:id). */
  open: { own: string } | Pick<EntityRef, 'kind' | 'id'> | null
  openRow: (id: string) => void
  openOther: (ref: Pick<EntityRef, 'kind' | 'id'>) => void
  close: () => void
  selection: Selection
  views: readonly ViewDef[]
  dirty: boolean
  save: Act<{ name: string; asNew: boolean }, unknown, 'saveView'> | null
}
/** sort: the list's own order when the address has none, as the server names it: "-followers". */
export type UseListState = (screen: string, o: { views: readonly ViewDef[]; filters: readonly FilterDef[]; sort?: string }) => ListState
export type BulkAct = Act<never, Together>
