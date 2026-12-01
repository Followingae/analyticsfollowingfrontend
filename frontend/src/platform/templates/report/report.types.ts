export type { MoneyTile, PageAction, ReportProps, Tile } from '@/platform/templates/types'

/** The page while its numbers have not answered: the figures, the baselines of the charts, rows. */
export interface ReportSkeletonProps {
  strip?: number
  /** A second chart stands beside the first. */
  side?: boolean
  /** An office screen: nothing around it. */
  wall?: boolean
}
