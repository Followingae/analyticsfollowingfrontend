import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'
import type { VerbId } from '@/platform/state/verb'

/** What can be done with the rows that are chosen. Rises when one is, sinks when none is. One press is one request for all of them.
 *  A verb the server grants for some of the rows says for how many. */
export interface BulkBarProps {
  /** Rows that are chosen. 0: not drawn. */
  count: number
  /** Everything that matches the filters is chosen, loaded or not. */
  all: boolean
  /** How many match the filters, for "Select all 2,431". null: not known, or the rows still belong to the filter before: not offered. */
  total: number | null
  noun: { one: string; many: string }
  /** A line about the chosen rows: their sum, where the viewer sees that side. */
  summary?: ReactNode
  /** In menu order. A verb nobody of the chosen rows grants is not drawn. */
  verbs: readonly VerbId[]
  /** For how many of the chosen rows a verb may be pressed, where that is not all of them: "for 9 of 12". */
  partly?: Readonly<Partial<Record<VerbId, number>>>
  onVerb: (verb: VerbId) => void
  press?: Press | null
  onClear: () => void
  /** Chooses everything that matches. null: not offered. */
  onAll?: (() => void) | null
  /** floating: over the page. docked: the foot of a sheet or a dialog. */
  form?: 'floating' | 'docked'
}
