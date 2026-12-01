import type { FigureSize } from '@/platform/core/data/figure'

/** cost, sell, margin and payout follow the viewer: drawn only when the server sent the amount and the viewer's scope has that side.
 *  own: what a brand or a client owes or budgets. It is the only kind brand-safe code may write, and the team's layers may not write it. */
export type MoneySide = 'cost' | 'sell' | 'margin' | 'payout' | 'own'
/** An amount. Draws nothing for null, nothing for a side the viewer does not see whatever the server sent, and nothing on Today or a wall.
 *  With a label it is MoneyByRole or a column of moneyColumn, so the label goes with the figure. */
export interface MoneyProps {
  /** Fils: whole numbers, never floats. */
  cents: number | null | undefined
  kind: MoneySide
  /** ISO code. Left out: dirhams, with the sign. Any other currency shows its code in label step. */
  currency?: string
  /** With the two decimals: invoices, payout lines and wherever a price is set. */
  exact?: boolean
  /** 24K, 1.68M: tiles and strips. */
  compact?: boolean
  /** A figure step, or the size of the text around it. */
  size?: FigureSize | 'inherit'
  /** The far end of a range: "3,000 to 5,000". */
  to?: number | null
}
export interface MoneySkeletonProps { size?: FigureSize | 'inherit' }
