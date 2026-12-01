import type { ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import type { TalkRequest } from '@/platform/brand/reviewer/talk-to-us-action'
import type { Act } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { ChangeRequest } from '@/platform/shared/review/change-request-composer'

/** An answer to a piece: which, the version that was looked at, and the revision that was read. */
export interface PieceAnswer { id: string; version: number; revision: string }
export interface PieceChanges extends PieceAnswer { request: ChangeRequest }
/** The five answers a client can give, as the area defines them. Each can be taken back for as long as the server holds it. */
export interface DecisionActs {
  approve: Act<PieceAnswer, unknown, 'approvePiece'>
  changes: Act<PieceChanges, unknown, 'requestChanges'>
  confirm: Act<PieceAnswer, unknown, 'confirmProof'>
  talk: Act<TalkRequest, unknown, 'talkToUs'>
  flag: Act<TalkRequest, unknown, 'flagProblem'>
}
/** The foot of the column where a decision is taken, with one lime action and no other. What it offers is the mode of the piece. A press goes at
 *  once and can be taken back while the server holds it: the bar then shows the decision as a line with Undo. A refused press stays on the bar with
 *  its sentence and Try again. A piece that was answered meanwhile shows who answered, and nothing can be pressed. A person who may not decide reads
 *  why in place of the buttons. Its keys: a approves or says it looks right, c asks for changes or flags. */
export interface DecisionBarProps {
  piece: ReviewPiece
  acts: DecisionActs
  /** The piece as a record, for what is written about it. */
  subject: EntityRef
  /** Where what is typed in Talk to us is kept. null: it keeps none. */
  place: string | null
  /** column: the foot of the context column. phone: fixed over the foot of the window, with the taller buttons. */
  form?: 'column' | 'phone'
  /** A note is being written above it. The bar steps aside: the composer's Send is then the one lime action. */
  composing?: boolean
  /** A note was begun on this piece and not sent: "Draft note". */
  draft?: boolean
  /** Request changes was pressed: the composer opens above the bar. */
  onCompose: () => void
  /** The server has the answer, or holds it. The next piece may come. */
  onAnswered: (answer: 'approved' | 'confirmed' | 'talk' | 'flagged') => void
  /** The answer was taken back: this piece stays, or comes back. */
  onTakenBack: (id: string) => void
}
export interface DecisionBarSkeletonProps { form?: DecisionBarProps['form'] }
