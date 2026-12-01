import type { FigureSize } from '@/platform/core/data/figure'

/** What was agreed in another currency, beside the dirhams it comes to. amount: in the smallest unit of that currency. */
export interface Agreed { amount: number; currency: string; rate: number | null; rateAt: string | null }
/** A priced thing, with the sides of it a viewer may see and no other: it draws through the core Money and decides only which sides stand.
 *  Talent see cost, account managers and sales see sell, leadership both and the margin, everybody else no line at all. A side out of scope
 *  takes no room, and the label goes with the figure: never a blank, never a gap. Fils in, never floats. A side the server did not send is
 *  left out. One it sent as unknown is null. */
export interface MoneyByRoleProps {
  cost?: number | null
  sell?: number | null
  /** Runs, bank files and totals of payments. Leadership only. */
  payout?: number | null
  /** single: one side. pair: cost, an arrow, sell. full: the pair and the margin bar. total: a large figure under its label.
   *  inline: inside a sentence, at the size of the text. */
  form?: 'single' | 'pair' | 'full' | 'total' | 'inline'
  /** single, total and inline: which side. auto: the one the viewer sees, sell before cost. */
  side?: 'cost' | 'sell' | 'margin' | 'payout' | 'auto'
  /** A caption that goes with the figure and leaves with it: "Sell total". */
  label?: string
  /** "from" before the figure: the lowest of several. */
  from?: boolean
  /** full: the band's target margin, in percent. */
  target?: number | null
  size?: FigureSize
  /** With the two decimals: wherever a price is set or paid. */
  exact?: boolean
  /** The far end of a range. */
  to?: number | null
  /** The agreed amount in its own currency, drawn first, with the dirhams under it. */
  agreed?: Agreed | null
  /** In a table cell or a fact: what is not known, for the Dash that then stands there. Left out: an unknown amount is not drawn. */
  what?: string
}
