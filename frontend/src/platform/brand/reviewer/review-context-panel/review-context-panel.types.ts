import type { ReactNode } from 'react'
import type { ListDef, Read } from '@/platform/data/query'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'
import type { BriefPoint } from '@/platform/shared/review/brief-checklist'
import type { CaptionCheck } from '@/platform/shared/review/caption-block'
import type { ReviewItem } from '@/platform/shared/review/review-item-card'
import type { AnswerVia, ReviewEvent } from '@/platform/shared/review/review-timeline'
import type { Pin } from '@/platform/shared/review/timecode-pin'

/** What a client may do with a piece now, as the server says it and never worked out from the state. decide: Request changes and Approve.
 *  talk: the edits are used, so Talk to us stands where Request changes stood. proof: Flag a problem and Looks right. flag: Flag a problem alone.
 *  read: nothing, and the line of the decision stands in the place of the buttons. */
export type DecisionMode = 'decide' | 'talk' | 'proof' | 'flag' | 'read'
/** One version that was put before the client, and what was asked on it. */
export interface PieceVersion {
  number: number
  /** When it was put before the client. */
  sentAt: string | null
  caption: string | null
  /** Places of the frames that are new, and of those that went, against the version before. */
  added: readonly number[]
  removed: readonly number[]
  /** by: a role or a name of the client's own team, as the server words it. */
  asked: { by: string; at: string; via: AnswerVia | null; note: string; pins: readonly Pin[] } | null
}
/** One piece with everything that is read beside it. No amount, no payment and nobody's phone is in it. A part that is not known is null or empty,
 *  and its block is not drawn. */
export interface ReviewPiece extends ReviewItem {
  /** What an answer carries, so it lands only on the piece that was looked at. */
  revision: string
  mode: DecisionMode
  /** The size of the creator, as the server bands it. */
  band: SizeBandKey | null
  /** null: not known, and nothing is said about edits. */
  rounds: { allowed: number; used: number; givenBack: number } | null
  caption: string | null
  checks: readonly CaptionCheck[]
  points: readonly BriefPoint[]
  /** Oldest first. */
  versions: readonly PieceVersion[]
  /** What the content may be used for, in the server's words, and the last UAE day of it. */
  usage: { line: string; ends: string | null } | null
  /** The decision that stands, as an event of the piece. null: none yet. */
  decision: ReviewEvent | null
  /** The UAE day a new version is expected. */
  expectedOn: string | null
  /** The latest three, newest first, and how many there are in all. */
  events: readonly ReviewEvent[]
  eventsTotal: number
  /** Files may be taken. */
  downloads: boolean
  /** Other places where the full set may be opened. There is one such place. */
  opens: readonly 'frameio'[]
  /** Somebody can be talked to. A client reads the role and never a name. */
  manager: boolean
}
/** Everything that is read beside a piece, in a fixed order: who made it, what it is for, the window and the edits, the warning where silence would
 *  approve, the caption and its checks, the points of the brief, the use that was agreed, the versions, the last three events, and the way to a
 *  person. A block without data is not drawn. It scrolls by itself and keeps its place by the kind of block while one piece follows another.
 *  A creator is plain text: nothing peeks here. */
export interface ReviewContextPanelProps {
  read: Read<ReviewPiece>
  /** column: beside the stage. drawer: over it, on a tablet. sheet: pulled up from the foot, on a phone. */
  form?: 'column' | 'drawer' | 'sheet'
  /** The whole history: read when "See all" is pressed, and drawn in the column. */
  history: ListDef<ReviewEvent>
  /** The campaign's own review list. null: its name is plain text. */
  campaignHref: string | null
  /** The client's own tick, kept for their team. Left out: the points are read only. */
  onTick?: (pointId: string, on: boolean) => void
  /** Given while a change may be asked for: a missing check is put into the note. */
  onAdd?: (check: CaptionCheck) => void
  /** Given with two versions or more: the one that was pressed is put beside the newest. */
  onCompare?: (version: number) => void
  /** Given while files may be taken. */
  onDownload?: () => void
  /** Given where the full set may be opened in another place, in a new tab. */
  onOpenSet?: () => void
  /** The quiet way to a person, at its end: TalkToUsAction as a link. */
  talk?: ReactNode
}
export interface ReviewContextPanelSkeletonProps { form?: ReviewContextPanelProps['form'] }
