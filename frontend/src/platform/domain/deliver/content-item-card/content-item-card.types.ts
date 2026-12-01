import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { DeemedTerm } from '@/platform/shared/review/deemed-approved-badge'
import type { ReviewWindow } from '@/platform/shared/review/review-window-countdown'
import type { Owner } from '@/platform/state/define'

/** One piece of content, as the team's queue shows it. */
export interface ContentItem extends RowBase {
  /** Our own store. null: it is still being prepared. */
  poster: string | null
  kind: 'video' | 'image'
  version: number
  /** A value of the review_item map. */
  state: string | null
  late: boolean
  since: string | null
  creator: TeamCreatorBrief
  campaign: EntityRef
  /** "Reel 1 of 2". */
  deliverable: string
  /** What the client asked to change, in their words. */
  note: string | null
  /** Where the piece also lives in the review tool outside, and how many comments it has there. */
  outside: { href: string; comments: number | null } | null
  /** Who of the team checked it: a person, or the role. */
  checkedBy: EntityRef | Owner | null
  /** Who approved it and when. */
  decided: { by: EntityRef | Owner | null; at: string } | null
  /** A share from 0 to 1 while it is sent up. null: it is not. */
  upload: number | null
  window: ReviewWindow | null
  rounds: { allowed: number; used: number } | null
  deemed: DeemedTerm | null
}
/** A piece of content, and the content is the card: its poster at 4:5, its versions as a stacked edge, then the creator, what it is, its state
 *  and its review line. The team's actions stand at its foot by role and by grant. Sending to a client always asks first, with the recipients. */
export interface ContentItemCardProps {
  row: ContentItem
  /** card: in a grid. row: in the queue's list. large: in the lightbox, with the player and the thread of notes. */
  form?: 'card' | 'row' | 'large'
  href: string
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  onVerb: (verb: 'sendForReview' | 'reviewContent' | 'checkPiece' | 'recordAnswer' | 'passOn' | 'remindClient') => void
  press?: Press | null
  /** large: the player and the notes. */
  children?: ReactNode
  menu?: ReactNode
}
export interface ContentItemCardSkeletonProps { form?: ContentItemCardProps['form']; count?: number }
