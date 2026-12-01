import type { Tone } from '@/platform/state/define'

/** A tiny trend without axes. Fewer points than it needs (seven in a tile, three in a cell): not drawn. In a row it takes no focus:
 *  the figure beside it carries the value. */
export interface SparklineProps {
  /** Oldest first. null: not measured at that point. */
  series: readonly (number | null)[]
  /** line: a continuous measure. columns: counts per period, the last one ink. */
  form?: 'line' | 'columns'
  /** tile: 32 high. row: 24 high. Both as wide as their place. */
  size?: 'tile' | 'row'
  /** What it shows, for its summary: "Followers over 30 days". */
  label: string
  /** From the measure's own state, never chosen. */
  tone?: Tone
}
export interface SparklineSkeletonProps { size?: 'tile' | 'row' }
