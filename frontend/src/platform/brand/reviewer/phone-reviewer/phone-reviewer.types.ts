import type { ReactNode } from 'react'
import type { ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import type { Read } from '@/platform/data/query'

/** Review on a phone: one piece a screen. The piece fills the width under a floating bar with the way out, the place in the order and the due chip,
 *  then a row with who made it and what it is, and the decision fixed over the foot. A swipe sideways is the next piece or the one before, and two
 *  buttons say the same. The row pulls the column up as a sheet. The composer is a sheet of its own over the keyboard. The Reviewer fills it:
 *  it holds no read and no press of its own. */
export interface PhoneReviewerProps {
  read: Read<ReviewPiece>
  /** The place in the order, from 1. null: not known yet. */
  at: { index: number; total: number } | null
  /** The way out. */
  close: { label: string; href: string }
  /** The piece in its player. After the last piece it is the line that everything is done. */
  stage: ReactNode
  /** The column, for the sheet. */
  panel: ReactNode
  /** The decision. */
  bar: ReactNode
  /** Given while a change is being written: a full sheet. */
  composer?: ReactNode
  onCloseComposer?: () => void
  /** null: there is no piece on that side. */
  onNext: (() => void) | null
  onPrevious: (() => void) | null
  /** upright, or on its side for a wide video: the player takes the window and the decision stays. */
  form?: 'upright' | 'wide'
}
export interface PhoneReviewerSkeletonProps { form?: PhoneReviewerProps['form'] }
