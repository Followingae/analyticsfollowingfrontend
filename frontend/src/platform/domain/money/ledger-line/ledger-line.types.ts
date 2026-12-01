import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'

/** One movement of money in the books. */
export interface LedgerEntry extends RowBase {
  /** A UAE day. */
  day: string
  direction: 'in' | 'out'
  /** Fils, without a sign: the direction says which way. */
  cents?: number | null
  /** ISO code. Left out: dirhams. */
  currency?: string
  /** What it is, in reading order: its own words, and the records it names. */
  parts: readonly (string | EntityRef)[]
  source: 'bank' | 'books' | 'payout_run' | 'manual'
  /** The balance after it. */
  balanceCents?: number | null
  state: 'posted' | 'pending' | 'reversed'
  /** The entry that reversed it. */
  reversal: EntityRef | null
  /** The record it came from. null: it opens nothing. */
  href: string | null
}
/** One line of the ledger: a glyph for the direction, what it is with its names as links, where it came from, the amount with a plus or a
 *  minus in ink, and the balance after it. Colour never says the direction. A day's divider is the list's. Leadership and finance only. */
export interface LedgerLineProps {
  row: LedgerEntry
  /** compact: without the balance. statement: for print. */
  form?: 'line' | 'compact' | 'statement'
  focused?: boolean
}
export interface LedgerLineSkeletonProps { count?: number }
