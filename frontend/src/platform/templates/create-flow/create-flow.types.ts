export type { CreateProps, PageAction } from '@/platform/templates/types'

/** The page while its draft has not answered: the steps and the form. */
export interface CreateSkeletonProps {
  steps?: number
  /** A summary stands beside the form. */
  summary?: boolean
}
