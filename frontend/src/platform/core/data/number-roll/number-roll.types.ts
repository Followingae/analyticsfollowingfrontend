import type { FigureFormat } from '@/platform/core/data/figure'

/** Digits that roll to a new value like an odometer. Used by Figure at xl, l and m and by the centre of a Ring; never in a table.
 *  Under calm motion the value is swapped. */
export interface NumberRollProps {
  value: number
  format?: FigureFormat
  /** Rolls up from 0 the first time. The caller asks useArrival and hands its answer over. */
  arrive?: boolean
  /** What a screen reader hears instead of the wheels: "12 waiting". */
  label?: string
}
