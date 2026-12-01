import type { EntityRef } from '@/platform/lib/entity'
import type { DeemedTerm } from '@/platform/shared/review/deemed-approved-badge'
import type { Pin } from '@/platform/shared/review/timecode-pin'
import type { Owner } from '@/platform/state/define'

/** How a client gave an answer that was not given here. posted: the piece went live, and that is the answer. */
export type AnswerVia = 'whatsapp' | 'call' | 'email' | 'meeting' | 'posted'
/** One thing that happened to a piece, written by the system as a record of what a person did. Nothing is summarised and nothing is changed
 *  afterwards. opened, reminded and the team's own checks are never sent to a client. */
export interface ReviewEvent {
  id: string
  at: string
  what: 'sent' | 'opened' | 'changes_asked' | 'new_version' | 'approved' | 'deemed_approved' | 'talk_raised' | 'talk_answered' | 'paused' | 'resumed'
    | 'reminded' | 'checked' | 'live' | 'proof_checked' | 'flagged' | 'round_given_back'
  /** A person, or the role where a client must not read a name. null: the system. */
  actor: EntityRef | Owner | null
  /** Where an answer was given when it was not given here. */
  via?: AnswerVia | null
  /** reminded: how. automatic: the one bundled email a merchant may get. */
  how?: 'email' | 'whatsapp' | 'automatic' | null
  /** Who wrote down an answer that was given somewhere else. */
  recordedBy?: Owner | null
  /** The words that came with it: the change note, the reason of a pause. */
  note?: string | null
  pins?: readonly Pin[]
  version?: number | null
  term?: DeemedTerm | null
}
/** The history of one piece, drawn with the core Timeline: one event a row, its sentence, who did it and their role, and the time. An answer
 *  given somewhere else carries its channel and who wrote it down. For a client it holds only what concerns them. For the team it is the whole
 *  record, kept for disputes. No events: not drawn. */
export interface ReviewTimelineProps {
  /** For a screen reader: "History of Reel 1 of 2". */
  label: string
  events: readonly ReviewEvent[]
  /** short: the last three and "See all". full: all of it. */
  form?: 'short' | 'full'
  /** Left out: a client reads it. */
  side?: 'brand' | 'team'
  /** short: opens the whole history. */
  onAll?: () => void
  /** Older events that are not loaded. */
  earlier?: { count: number; loading: boolean; onLoad: () => void } | null
}
export interface ReviewTimelineSkeletonProps { events?: number }
