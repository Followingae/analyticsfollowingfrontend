import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'

/** One deal of the sales board. */
export interface Deal extends RowBase {
  brand: EntityRef
  title: string
  /** A value of the deal map. */
  state: string | null
  /** What it is worth. Drawn only for a viewer who sees that side. */
  valueCents?: number | null
  /** The next step in the server's words, and when it is due. */
  next: { line: string; due: string | null; late: boolean } | null
  owner: EntityRef | null
  lastTouch: string | null
  /** Won and not paid yet: what is still owed. */
  unpaidCents?: number | null
}
/** A deal as a card of a lane: the brand, the title, its value by role, the next step with its day, the owner and when it was last touched.
 *  A won deal that is not paid says so until it is. It moves between lanes by drag or from its menu, only where the deal map has the move and
 *  the server grants its verb: the board owns that, the card only shows that it is lifted. */
export interface DealCardProps {
  deal: Deal
  /** card: in a lane. row: in a client's story. compact: the brand, the title and the next step, on Today, where no amount is drawn. */
  form?: 'card' | 'row' | 'compact'
  /** The deal's sheet. null: it opens nothing. */
  href: string | null
  onOpen?: () => void
  /** It is lifted. */
  dragging?: boolean
  focused?: boolean
}
export interface DealCardSkeletonProps { form?: DealCardProps['form']; count?: number }
