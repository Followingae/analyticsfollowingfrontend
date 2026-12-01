import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'

/** A proposal as a list shows one. */
export interface ProposalSummary extends RowBase {
  name: string
  client: EntityRef
  /** The proposal's own label: a word, and which of the chart palette's eight colours its dot takes. */
  label: { text: string; hue: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 } | null
  /** A value of the proposal map. */
  state: string | null
  late: boolean
  since: string | null
  creators: number | null
  picked: number | null
  declined: number | null
  /** The first of the picked creators. */
  faces: readonly EntityRef[]
  /** Totals, drawn by side. */
  costCents?: number | null
  sellCents?: number | null
  /** The target margin, in percent. */
  target?: number | null
  sentAt: string | null
  /** When the client last opened it. null: not opened. */
  openedAt: string | null
  owner: EntityRef | null
  /** The agreement it belongs to. */
  parent: EntityRef | null
  /** How many more creators the client asked for. */
  more: number | null
  /** Its share link has run out. */
  linkExpired: boolean
}
/** One proposal a row: the client's tile, the name over the client, its own label as a dot and a word, the state, the creators and how many
 *  were picked, their faces, the totals by role, what the client did with it, and the owner. A proposal of an agreement stands indented under
 *  it. The whole row is one link to the proposal. */
export interface ProposalRowProps {
  row: ProposalSummary
  /** compact: on a client's record. card: on a phone. */
  form?: 'row' | 'compact' | 'card'
  href: string
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  menu?: ReactNode
}
export interface ProposalRowSkeletonProps { form?: ProposalRowProps['form']; count?: number }
/** What the columns leave out. */
export interface ProposalColumnsOptions { /** On a client's record: the client is not a column. */ client?: boolean }
