import type { IconKey } from '@/platform/icons/map'

export interface SegmentedOption<V extends string> { value: V; label: string; icon?: IconKey }
/** Two to five ways to show one thing: table or tiles, a period, a density. A radio group: arrows move and choose. Never for going somewhere
 *  (that is tabs) and never for filters with counts (that is a tag). */
export interface SegmentedProps<V extends string = string> {
  /** What is switched: "Shape". */
  label: string
  options: readonly SegmentedOption<V>[]
  value: NoInfer<V>
  onChange: (value: V) => void
  size?: 'md' | 'sm'
  /** The glyphs alone. Every option then has one, and its label is its name. */
  iconOnly?: boolean
}
