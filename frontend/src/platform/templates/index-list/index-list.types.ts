export type { Clear, IndexProps, MoneyTile, PageAction, Tile } from '@/platform/templates/types'

/** The page while its list has not answered: the head and the views at once, bars for the figures, twelve rows of the real widths. */
export interface IndexSkeletonProps {
  /** How many figures stand in the strip. 0 or left out: none. */
  strip?: number
  /** The rows are tiles. */
  shape?: 'table' | 'grid'
  /** The grid tracks of the columns that will stand there. */
  columns?: readonly string[]
  /** The header of the record this list belongs to stands over it. */
  cover?: boolean
}
