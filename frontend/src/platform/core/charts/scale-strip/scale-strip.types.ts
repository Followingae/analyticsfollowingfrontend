import type { FigureFormat } from '@/platform/core/data/figure'
import type { MoneySide } from '@/platform/core/data/money'

/** One line with dots, a median and a marker: where a value stands among others. A rate among the rates of a band, a price in its guide.
 *  The same numbers stand in a hidden table. An amount is drawn only for a viewer who sees its side. */
export interface ScaleStripProps {
  /** Its name and the caption of its table: "Reel rates in this band". */
  label: string
  min: number
  max: number
  /** What the others stand at. */
  points: readonly number[]
  median?: number | null
  /** Where this one stands, and what it is called: "This creator". null: it is not placed yet. */
  marker?: { value: number; label: string } | null
  format: Exclude<FigureFormat, 'exact'> | { money: MoneySide }
}
