import type { FigureFormat } from '@/platform/core/data/figure'
import type { MoneySide } from '@/platform/core/data/money'

interface Scale {
  /** Its accessible name: "Followers". */
  label: string
  min: number
  max: number
  step?: number
  /** log: for followers, where 10K to 1M must be usable. */
  scale?: 'linear' | 'log'
  /** How its values read. An amount is drawn, and the slider is mounted, only for a viewer who sees that side. */
  format: Exclude<FigureFormat, 'exact'> | { money: MoneySide }
  /** Values that are labelled under the track. */
  ticks?: readonly number[]
  /** Small inputs under the track for an exact value. */
  inputs?: boolean
  /** Why it cannot be changed now. */
  blocked?: string | null
}
/** One value, or a range with two thumbs. Arrows step, Shift steps ten times. A filter is told when the thumb is let go, not on every pixel. */
export type SliderProps = Scale & (
  | { range?: false; value: number; onChange: (value: number) => void }
  | { range: true; value: readonly [number, number]; onChange: (value: readonly [number, number]) => void })
