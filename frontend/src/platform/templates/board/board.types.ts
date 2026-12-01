export type { BoardProps, ColumnBoard, LaneBoard, PageAction } from '@/platform/templates/types'

/** The page while its lanes have not answered: the lane headers and three cards each. */
export interface BoardSkeletonProps { lanes?: number }
