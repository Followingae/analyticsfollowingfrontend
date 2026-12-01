import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Outcome, Press } from '@/platform/data/act'
import type { PickedLine } from '@/platform/domain/pricing/deliverable-picker'
import type { Agreed } from '@/platform/domain/pricing/money-by-role'

/** What one creator quoted for one client list. The working price is what was agreed, or else what was asked. */
export interface Quote extends Allowed {
  asked: (Agreed & { cents: number | null }) | null
  /** What we agreed to pay. Left out: not this viewer's to read. */
  agreedCents?: number | null
  /** What it is sold for. Left out: not this viewer's to read. */
  sellCents?: number | null
  /** What the price is for. */
  bundle: readonly PickedLine[]
  /** Months the content may be used. */
  usageMonths: number | null
  note: string | null
  /** Why the server flags it: over the band of the brief, or well above what they last agreed with us. */
  flags: readonly ('over_band' | 'above_last')[]
}
/** What was typed in the editor, and nothing else. */
export interface QuoteEdit { askedAmount?: number | null; askedCurrency?: string; agreedCents?: number | null; bundle?: readonly PickedLine[]; usageMonths?: number | null; note?: string | null; alsoStandard?: boolean }
/** One price in a sheet's column, calm: the working price by role, a caption where the ask differs or was in another currency, and small dots
 *  for what the server flags. A press or Enter opens its editor. A role without the cost side reads nothing here. Leadership read the sell
 *  under the cost. null: nothing quoted yet, and "Add rate" shows only under the pointer or the focus. */
export interface QuoteCellProps {
  quote: Quote | null
  /** Left out: read only. Only what was touched is in it. */
  onSave?: (changed: QuoteEdit) => Promise<Outcome>
  press?: Press | null
  /** Folded under "Similar rates" in the editor. */
  guide?: ReactNode
  /** The editor closed: where the focus goes in the sheet. */
  onLeave?: (to: 'down' | 'right' | 'stay') => void
}
