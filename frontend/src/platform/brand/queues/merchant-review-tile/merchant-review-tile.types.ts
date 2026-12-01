import type { ReviewGlance } from '@/platform/brand/queues/brand-home-review-block'
import type { Read } from '@/platform/data/query'

/** What a merchant has to look at, with much space around it: three posters that overlap, the count, when the soonest is due, and one way in. The
 *  posters part under the pointer. Nothing waiting, or a read that failed: nothing is drawn. It always opens a piece, or the list when there are
 *  several, and never a place that shows nothing. */
export interface MerchantReviewTileProps {
  read: Read<ReviewGlance>
  /** tile: in the grid of the home. row: the first line of a campaign's content. */
  form?: 'tile' | 'row'
  /** Where Review goes: the room at the first piece, or the list of this campaign. */
  href: string
}
export interface MerchantReviewTileSkeletonProps { form?: MerchantReviewTileProps['form'] }
