import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** The share of a price we keep, as a short track with the target standing through it and the percentage beside it. At or over the target it is
 *  good, under it warn, and a price under its cost has no fill and reads in the bad tone with a minus. Leadership only: for everybody else, and
 *  where either side is missing, nothing is drawn. The share is worked out by lib/margin.pure and by nothing else. */
export interface MarginBarProps {
  /** Fils. */
  cost: number | null | undefined
  sell: number | null | undefined
  /** The band's target, in percent. null: no target, and no tick is drawn. */
  target: number | null
  /** For the tooltip: whose target it is. */
  band?: SizeBandKey | null
  /** inline: in a row. large: with cost and sell under its two ends. number: the percentage alone with a dot, in dense tables. */
  form?: 'inline' | 'large' | 'number'
}
