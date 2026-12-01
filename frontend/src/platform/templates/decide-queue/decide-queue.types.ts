export type { Clear, DecideProps, GroupDef, PageAction } from '@/platform/templates/types'

/** The page while its queue has not answered: eight items and one card. */
export interface DecideSkeletonProps {
  /** The things decided here have media: a panel stands beside the card. */
  media?: boolean
}
