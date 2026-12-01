'use client'
import type { ListState, UseListState } from './list-state.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
const nothing = (): void => undefined
const NO_IDS: ReadonlySet<string> = new Set()
/** Not built yet: the address is not read and not written. It answers the first view, no filter and an empty selection, so what is given a list
 *  state can already be drawn. */
export const useListState: UseListState = (_screen, o): ListState => ({
  query: {}, view: o.views[0]?.id ?? '', q: '', sorts: [], setSorts: nothing, filtered: false, shape: 'table',
  columns: { order: [], hidden: [], widths: {} }, setColumns: nothing, set: nothing, clear: nothing,
  open: null, openRow: nothing, openOther: nothing, close: nothing, selection: { ids: NO_IDS, all: false, onChange: nothing },
  views: o.views, dirty: false, save: null,
})
