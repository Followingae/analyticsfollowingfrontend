import type { MetricTileProps } from '@/platform/core/data/metric-tile'

/** Two to four tiles in one row, parted by space alone. A tile without a value drops out; when none is left the strip is not drawn. */
export interface MetricStripProps {
  /** What the numbers are of, for a screen reader: "Creators in numbers". */
  label: string
  /** Four at most: a fifth number means the strip has two subjects. */
  tiles: readonly (MetricTileProps & { id: string })[]
  /** free: each as wide as its content. even: equal columns. */
  form?: 'free' | 'even'
  size?: 'default' | 'compact'
}
export interface MetricStripSkeletonProps { count?: 2 | 3 | 4; size?: 'default' | 'compact' }
