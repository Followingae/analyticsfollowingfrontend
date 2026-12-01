/** How a series is drawn. A chart never tells two series apart by colour alone: the second is an ink pattern, the one before is an outline. */
export type SeriesMark = 'first' | 'second' | 'before' | 'target'
/** Shown only with two series or more: each name with a swatch drawn exactly like its mark. */
export interface LegendProps { series: readonly { id: string; label: string; mark: SeriesMark }[] }
/** The numbers of a chart as a table that only a screen reader meets. Every chart draws one. */
export interface ChartTableProps {
  caption: string
  /** The header of the first column and of every series. */
  columns: readonly string[]
  /** A label, then one value per series, already in the words a person reads. null: not known. */
  rows: readonly { id: string; label: string; values: readonly (string | null)[] }[]
}
