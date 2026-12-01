import type { ReactNode } from 'react'
import type { ReviewGlance } from '@/platform/brand/queues/brand-home-review-block'
import type { NextExpected } from '@/platform/brand/queues/review-empty-caught-up'
import type { DecisionMode } from '@/platform/brand/reviewer/review-context-panel'
import type { ListState } from '@/platform/core/lists/list-state'
import type { Act, Many, Together } from '@/platform/data/act'
import type { List, Read } from '@/platform/data/query'
import type { ReviewItem } from '@/platform/shared/review/review-item-card'
import type { IndexProps } from '@/platform/templates/types'

/** A piece as a list holds it. */
export interface QueuePiece extends ReviewItem {
  /** What this person may do with it. Only a piece they may decide can be chosen. */
  mode: DecisionMode
  /** The UAE day a new version is expected. */
  expectedOn: string | null
  /** The live post, where it is ours to show. */
  postHref: string | null
  /** What stands now is not what was approved, or a file of it went. null: neither. */
  changed: 'since_approval' | 'file_removed' | null
}
export type QueueView = 'to_review' | 'changes' | 'approved'
/** One choice of a filter, with how many pieces it holds. */
export interface QueueChoice { value: string; label: string; count: number }
/** The figures over every kind of campaign, the soonest, what comes next and what can be filtered by. */
export interface ReviewSummary extends ReviewGlance {
  changesAsked: number
  approved: number
  next: NextExpected | null
  campaigns: readonly QueueChoice[]
  creators: readonly QueueChoice[]
  shapes: readonly QueueChoice[]
}
/** Everything a client has to answer, has asked to change and has approved, in one queue over every kind of campaign. It gives the Index template
 *  three figures that are its views, the soonest window beside them, filters from the summary, the pieces as cards or as rows, grouped: To review
 *  by the day it is due, Changes asked by campaign with the day a new version is expected, Approved by week. Several pieces can be approved at once,
 *  in To review only: one question that names every piece nobody has opened yet. Only To review may say it is clear, once it was read. */
export interface BrandReviewQueueProps {
  /** Made by the screen with queueViews() and queueFilters(). */
  state: ListState
  summary: Read<ReviewSummary>
  list: List<QueuePiece>
  /** The room at a piece, with the list it was opened from. */
  itemHref: (id: string) => string
  /** Start reviewing: the room at the first piece of the view. */
  onStart: (id: string) => void
  onOpen: (id: string) => void
  approveMany: Act<Many, Together, 'approvePieces'>
  /** Draws the page: `(index) => <Index {...index} />`. */
  children: (index: IndexProps<QueuePiece>) => ReactNode
}
