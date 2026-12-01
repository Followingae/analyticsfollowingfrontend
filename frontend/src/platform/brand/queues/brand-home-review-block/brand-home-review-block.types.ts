import type { Read } from '@/platform/data/query'
import type { ReviewItem } from '@/platform/shared/review/review-item-card'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'

/** What waits for a client's answer, at a glance: over every kind of campaign, or in one. */
export interface ReviewGlance {
  toReview: number
  /** The window that ends first. null: no piece has one. */
  soonest: ReviewWindow | null
  /** The piece whose turn it is. null: nothing waits. */
  first: string | null
  /** The first pieces in the order of the queue, five at most. */
  strip: readonly ReviewItem[]
  /** How many wait beyond the strip. */
  more: number
}
/** The first block of a client's home while something waits for their answer: the count, when the soonest is due, up to five posters with the faces
 *  of their creators, and the way in. A poster opens the room at that piece. Nothing waiting, or a read that failed: nothing is drawn, and what
 *  the home says then is the home's. */
export interface BrandHomeReviewBlockProps {
  read: Read<ReviewGlance>
  /** The room at a piece. */
  itemHref: (id: string) => string
  /** The queue. */
  allHref: string
}
/** The block at its final height, for a page that has nothing else to show in its place. */
export interface BrandHomeReviewBlockSkeletonProps { posters?: number }
