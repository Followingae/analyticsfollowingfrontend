import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { EntityRef } from '@/platform/lib/entity'
import type { CreatorIdentity } from '@/platform/shared/creators/identity'
import type { DeemedTerm } from '@/platform/shared/review/deemed-approved-badge'
import type { ShapeKind } from '@/platform/shared/review/review-shape'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'

/** One piece that waits for, or has had, a client's answer. The same record from both sides: a client and the team look at one item.
 *  It holds no amount. */
export interface ReviewItem extends Allowed {
  id: string
  shape: ShapeKind
  /** Frames of a story, files of a set. null: one. */
  count: number | null
  /** Our own store: the chosen frame, the first picture, the venue's photo. */
  poster: string | null
  version: number
  /** A value of the review_item map. */
  state: string | null
  window: ReviewWindow | null
  creator: Pick<CreatorIdentity, 'id' | 'name' | 'handle' | 'image'>
  /** "Reel 1 of 2". */
  deliverable: string
  campaign: EntityRef
  /** Nobody of the client's team has opened it. */
  fresh: boolean
  /** The first line of the changes that were asked for, in the asker's words. */
  note: string | null
  /** When it was decided. */
  decidedAt: string | null
  deemed: DeemedTerm | null
}
/** A piece in review, photo-led: a 3:4 poster with its shape's chip, the version, and when it is due on the picture, then the creator and what
 *  it is. card: in a grid. row: in a list, with the state and the due chip at its end. mini: a small poster with the face, on a home strip.
 *  large: with its decision, in a phone's list. The whole of it is one link into the reviewer at this piece. It never shows money. */
export interface ReviewItemCardProps {
  item: ReviewItem
  form?: 'card' | 'row' | 'mini' | 'large'
  /** The reviewer at this piece. null: it opens nothing. */
  href: string | null
  onOpen?: () => void
  /** null: it cannot be chosen here. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  /** Left out: a client reads it. */
  side?: 'brand' | 'team'
  /** row: at its end, after the chips: the last chase and the row's actions. */
  trailing?: ReactNode
  /** In the first row of a page: its poster is asked for at once. */
  first?: boolean
}
export interface ReviewItemCardSkeletonProps { form?: ReviewItemCardProps['form']; count?: number }
