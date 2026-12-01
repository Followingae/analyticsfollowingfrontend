import type { ReactNode } from 'react'
import type { BriefPlatform } from '@/platform/brand/briefs/platforms-and-deliverables-picker'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { ListState } from '@/platform/core/lists/list-state'
import type { Presses } from '@/platform/data/act'
import type { List } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { BriefStop } from '@/platform/shared/briefs/brief-status-timeline'
import type { VerbId } from '@/platform/state/verb'
import type { IndexProps } from '@/platform/templates/types'

/** A brief as a client's list holds it. The budget is their own. */
export interface BriefRow extends RowBase {
  /** null: no name yet, and it reads "Untitled brief". */
  name: string | null
  /** A value of the brief map. */
  state: string | null
  since: string | null
  platforms: readonly BriefPlatform[]
  pays: 'paid' | 'barter' | 'both' | null
  budgetCents: number | null
  /** The upper end, where a range was given. */
  budgetMaxCents: number | null
  /** Paid every month, and for how many months. null: for the whole campaign. */
  monthly: { months: number | null } | null
  editedAt: string | null
  /** Who edited it last, where it is shared. */
  editedBy: string | null
  stops: Readonly<Partial<Record<BriefStop, string>>>
  withdrawn: { at: string; by: 'client' | 'us' } | null
  proposal: EntityRef | null
  /** This person wrote it. A draft is its author's until it is shared. */
  author: boolean
  shared: boolean
  revision: string
}
/** One brief in a list: a draft with when it was edited and Continue, a sent one with its platforms, the budget, where it stands and the days
 *  that count, with Open proposal once there is one. Without a budget none is drawn. columns() holds the same facts, to be copied and read out. */
export interface BriefLineProps {
  brief: BriefRow
  /** row: in the list. mini: in the panel on the home. */
  form?: 'row' | 'mini'
  /** The brief's own page. */
  href: string
  /** The proposal it led to. null: none, or not theirs to open. */
  proposalHref: string | null
  focused?: boolean
  onVerb?: (verb: VerbId, brief: BriefRow) => void
  presses?: Presses
}
/** Every brief of the client's company, drafts first. It gives the Index template the head with New brief, the rows and their menu: Continue or Open,
 *  share, start from this one, ask to change, withdraw, delete. No filters, and nothing for several at once. With no brief at all the page is its
 *  head and the panel that invites one: a list of briefs is never called clear. */
export interface MyBriefsListProps {
  state: ListState
  list: List<BriefRow>
  /** May this person write one? Without it New brief is not drawn. */
  mayWrite: boolean
  href: (id: string) => string
  proposalHref: (proposal: EntityRef) => string | null
  onNew: () => void
  onOpen: (id: string) => void
  onVerb: (verb: VerbId, brief: BriefRow) => void
  presses?: Presses
  /** The panel that invites a first brief: NewBriefEntry. */
  invite: ReactNode
  /** Draws the page: `(index) => <Index {...index} />`. */
  children: (index: IndexProps<BriefRow>) => ReactNode
}
