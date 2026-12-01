import type { IconKey } from '@/platform/icons/map'

interface Base { label: string; icon?: IconKey; /** A fact beside the label. null: not known, not drawn. */ count?: number | null; size?: 'md' | 'sm' }
/** A category, a country, a size band, a filter value. Static, removable, or a toggle that filters. An unavailable filter is not shown. */
export type TagProps = Base & (
  | { form?: 'static' }
  | { form: 'removable'; onRemove: () => void }
  | { form: 'toggle'; on: boolean; onToggle: (on: boolean) => void })
/** Tags in a cell: the first few, then "+3", which opens the rest. */
export interface TagListProps {
  /** What they are, for a screen reader: "Categories". */
  label: string
  tags: readonly string[]
  /** How many stand before the "+3". */
  show?: number
  size?: 'md' | 'sm'
}
