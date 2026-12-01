import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { Change } from '@/platform/data/confirm-spec'
import type { List } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** One change of one price. Its before and after are amounts with their side, so a change of a side the viewer does not see is not listed. */
export interface PriceChange {
  id: string
  at: string
  /** A person, or the role where nobody is named. */
  by: EntityRef | Owner | null
  deliverable: DeliverableKey
  change: Change
  /** How it came about: typed, set for a whole band, agreed on a proposal, brought in by an import, or approved. */
  source: 'typed' | 'band' | 'proposal' | 'import' | 'approved'
  /** The proposal or the approval it came from. */
  from: EntityRef | null
  /** Where it went through an approval: a value of the approval map. */
  decision: string | null
}
/** Every change of a creator's prices, newest first, with a gutter of dates: who changed it, what from and to, and how it came about.
 *  Nothing recorded: not drawn. */
export interface PriceHistoryProps {
  /** For a screen reader: "Price history of Sara Haddad". */
  label: string
  list: List<PriceChange>
  /** full: the tab. deliverable: one deliverable, from its row. last: the last three, under the editor. */
  form?: 'full' | 'deliverable' | 'last'
  /** full: the deliverable it is narrowed to. null: all of them. */
  only?: DeliverableKey | null
  onOnly?: (deliverable: DeliverableKey | null) => void
}
export interface PriceHistorySkeletonProps { lines?: number }
