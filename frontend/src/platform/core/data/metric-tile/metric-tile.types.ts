import type { FigureChange, FigureFormat } from '@/platform/core/data/figure'
import type { MoneySide } from '@/platform/core/data/money'
import type { IconKey } from '@/platform/icons/map'

interface Base {
  label: string
  /** What is not known, for the tooltip of a tile that failed. A tile whose value is null is not drawn. */
  unknown: string
  change?: FigureChange
  /** At least seven points, oldest first. */
  series?: readonly number[]
  /** The list that makes up the number, with its filter in the address. */
  href?: string
  /** Or: a press that filters the list under it. */
  press?: () => void
  /** It is the filter that is on. */
  on?: boolean
  /** hero: once a screen at most. compact: inside panels and sheets. */
  size?: 'hero' | 'default' | 'compact'
  /** card: on a panel's surface, only where tiles stand among cards. */
  form?: 'plain' | 'card'
  icon?: IconKey
  /** A key of ports.why. */
  why?: string
}
/** A label, a figure, its change and its trend. The props of a template's Tile and MoneyTile are these, so a template spreads one into it. */
export type MetricTileProps = Base & (
  | { value: number | null; format?: Exclude<FigureFormat, 'exact'>; cents?: never; side?: never }
  | { cents: number | null; side: MoneySide; value?: never; format?: never })
export interface MetricTileSkeletonProps { size?: Base['size']; form?: Base['form']; series?: boolean }
