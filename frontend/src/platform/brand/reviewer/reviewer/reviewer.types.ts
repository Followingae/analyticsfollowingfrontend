import type { ReactNode } from 'react'
import type { NextExpected } from '@/platform/brand/queues/review-empty-caught-up'
import type { DecisionActs } from '@/platform/brand/reviewer/decision-bar'
import type { ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import type { Act } from '@/platform/data/act'
import type { ListDef, ReadDef } from '@/platform/data/query'
import type { ShapeData } from '@/platform/shared/review/review-shape'
import type { ReviewEvent } from '@/platform/shared/review/review-timeline'
import type { RoomProps } from '@/platform/templates/types'

/** The pieces in the order they are looked at: the order of the list the room was opened from. poster: for warming the next one. */
export interface ReviewOrder { steps: readonly { id: string; poster: string | null }[]; total: number }
/** What is kept for the client's team about a piece: that it was opened, or a tick on a point of the brief. It decides nothing and writes no line. */
export type PieceMark = { id: string; opened: true } | { id: string; point: string; on: boolean }
/** Where everything comes from. The room knows how to show a read and a press, and never which address they go to. */
export interface ReviewerDefs {
  /** Its seed is the card that opened it, where one did. */
  piece: (id: string) => ReadDef<ReviewPiece>
  /** What stands on the stage, one version at a time. */
  shape: (id: string, version: number) => ReadDef<ShapeData>
  history: (id: string) => ListDef<ReviewEvent>
  order: ReadDef<ReviewOrder>
  acts: DecisionActs
  /** Optimistic, without a receipt and without a question. */
  mark: Act<PieceMark, unknown, 'markPiece'>
  /** Takes the files of a piece: one, or all of them. */
  onDownload: (id: string, file: string | 'all') => void
  /** Opens the full set in a new tab. Asked for only where the piece says there is such a place. */
  onOpenSet: (id: string) => void
}
/** A screening room: one piece at a time, large, with what is needed to judge it beside it. It looks after the walk through the order, the note and
 *  its pins, the comparison of two versions, the keys and what follows an answer, and gives the Room template its bar, stage, column, foot and
 *  phone. After an answer the next piece comes, and Undo brings the one before back. After the last it says that everything is done.
 *  A piece somebody answered meanwhile says who, and is read only. Keys: a c j k Space Left Right p v i ?, none while something is typed. */
export interface ReviewerProps {
  /** The piece that is shown, as the address says it. */
  at: string
  /** Another piece of the same order: the address moves. */
  onAt: (id: string) => void
  defs: ReviewerDefs
  /** The list it was opened from. */
  close: { label: string; href: string }
  /** The review list of a campaign. null: names of campaigns are plain text. */
  campaignHref: (campaignId: string) => string | null
  /** queue: pieces of every campaign. campaign: one campaign, and after its last piece the way on to the others. */
  scope?: 'queue' | 'campaign'
  /** campaign: pieces of other campaigns wait too. */
  onward?: { label: string; href: string } | null
  /** What is known to come next, for the line after the last piece. */
  next: NextExpected | null
  /** Where the note of a piece is kept while it is written. null: it keeps none. */
  place: (id: string) => string | null
  /** Draws the room: `(room) => <Room {...room} />`. */
  children: (room: RoomProps) => ReactNode
}
