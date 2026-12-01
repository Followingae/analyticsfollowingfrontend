import type { ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import type { Act } from '@/platform/data/act'
import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'

/** What a client wrote to the team about a piece. */
export interface TalkRequest { id: string; text: string; files: readonly StoredFile[] }
interface Shared {
  piece: Pick<ReviewPiece, 'id' | 'state' | 'can' | 'blocked' | 'manager'>
  /** The piece as a record: files belong to it. */
  subject: EntityRef
  /** bar: the second button of the decision bar. link: the quiet line at the end of the column. */
  form?: 'bar' | 'link'
  /** Where what is typed is kept. null: it keeps none. */
  place: string | null
  /** The server has it, or holds it while it may be taken back. */
  onSent?: () => void
}
/** Opens a small box with the role that answers, one field and Send. What is sent becomes a request for the account manager and stops the clock of
 *  the piece. It never reaches the creator. A piece that is with the account manager already says so in its place, and a person who may not ask
 *  sees nothing. A text of fewer than five characters is refused on the field. talk: "What would you like to happen?". flag: "What is wrong?". */
export type TalkToUsActionProps =
  | (Shared & { kind?: 'talk'; act: Act<TalkRequest, unknown, 'talkToUs'> })
  | (Shared & { kind: 'flag'; act: Act<TalkRequest, unknown, 'flagProblem'> })
