import type { FigureFormat } from '@/platform/core/data/figure'
import type { MoneySide } from '@/platform/core/data/money'

export interface ColumnDatum {
  id: string
  /** "Oct", "12 Nov". */
  label: string
  /** null: not measured. Its place stays, nothing is drawn in it. */
  value: number | null
  /** The same period before, drawn behind it as an outline. */
  before?: number | null
  /** The period that is still running: filled ink. */
  current?: boolean
  /** Not complete yet, or a forecast: a dashed outline. */
  open?: boolean
}
/** Columns on a baseline, with the same numbers as a hidden table. One tab stop, arrows between columns. Fewer than two points: not drawn.
 *  An amount is drawn only for a viewer who sees its side. */
export interface ColumnChartProps {
  /** Its name and the caption of its table: "Bookings by month". The unit stands in the panel's title, never on the chart. */
  label: string
  data: readonly ColumnDatum[]
  format: Exclude<FigureFormat, 'exact'> | { money: MoneySide }
  /** The plot: 96 in a tile, 160 in a panel, 240 in a report. */
  height?: 96 | 160 | 240
  /** The names of the two series, where `before` is given. */
  series?: { now: string; before: string }
  /** A dashed rule with its label at the end. */
  target?: { value: number; label: string } | null
  /** The column that filters what is under the chart. */
  selected?: string | null
  /** Given: a column can be pressed. null: the filter is taken away. */
  onSelect?: (id: string | null) => void
}
export interface ColumnChartSkeletonProps { height?: 96 | 160 | 240; columns?: number }
