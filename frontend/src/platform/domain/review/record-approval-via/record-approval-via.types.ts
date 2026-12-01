import type { Outcome, Press } from '@/platform/data/act'
import type { StoredFile } from '@/platform/data/ports'
import type { EntityRef } from '@/platform/lib/entity'
import type { ChangeRequest } from '@/platform/shared/review/change-request-composer'
import type { AnswerVia } from '@/platform/shared/review/review-timeline'
import type { QuotedLine } from '@/platform/shared/writing/quoted-original'

/** A client's answer that was given somewhere else, as the team writes it down. */
export interface RecordedAnswer {
  answer: 'approved' | 'changes'
  via: AnswerVia
  /** The client's contact who said it. */
  who: string
  /** When it was said. Never a time to come. */
  at: string
  /** Their own words, as pasted. */
  words: readonly QuotedLine[]
  screenshot: StoredFile | null
  /** posted: the post's own address. */
  postHref: string | null
  /** changes: what they asked for. */
  changes: ChangeRequest | null
}
/** A dialog, open while it is mounted, in which the team writes down a client's answer that was given outside: approved or changes asked, how,
 *  who said it, when, their words, and a screenshot. Writing it down counts exactly like an answer given here: changes use an edit round and
 *  an approval releases the creator. It never messages the client. Its button is drawn once how, who and when are set. */
export interface RecordApprovalViaProps {
  /** One piece, or several that got the same answer. */
  items: readonly { id: string; poster: string | null; deliverable: string }[]
  /** The piece, or the campaign of several: screenshots belong to it. */
  subject: EntityRef
  /** The client's people who can have said it. */
  contacts: readonly { id: string; name: string; line: string | null }[]
  /** Edits allowed and used, where one piece is recorded. */
  rounds: { allowed: number; used: number } | null
  onRecord: (answer: RecordedAnswer) => Promise<Outcome>
  press?: Press | null
  onClose: () => void
}
