import type { ReactNode } from 'react'
import type { FilterDef, ListState, Preset } from '@/platform/core/lists/list-state'

/** One row over a list: search, presets named after who is blocking, the field filters behind one button, what is filtered as tags, and what stands at its
 *  end. Every change goes into the address at once: there is no Apply. A filter or a preset the viewer's role may not use is not offered. */
export interface FilterBarProps {
  /** The screen's one list state. The bar reads the filters from it and writes them to it. */
  state: ListState
  filters: readonly FilterDef[]
  /** Chips with counts. A count is a fact and is drawn at zero. */
  presets?: readonly Preset[]
  /** The page's search: "/" comes to it. Left out: no search. */
  search?: { label: string } | null
  /** minimal: search and presets, for short lists. */
  form?: 'full' | 'minimal'
  /** Sort orders offered in a menu, as the server names them: "-followers". */
  sorts?: readonly { value: string; label: string }[]
  /** Table or tiles. */
  shapes?: boolean
  /** At its end: the view menu. */
  trailing?: ReactNode
}
