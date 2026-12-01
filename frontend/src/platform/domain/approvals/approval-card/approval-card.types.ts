import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { Owner, Tone } from '@/platform/state/define'

/** What is asked to be decided. The glyph and the word of each kind are the card's. One the card does not know is still drawn, plainly. */
export type ApprovalKind = 'creator_price' | 'proposal_send' | 'agreement' | 'invoice' | 'payout_run' | 'merchant_campaign' | 'held_action' | 'release_request' | 'outreach_launch'
/** One thing that waits for a decision, as the server sends it. Who may decide it, and who may only wait, is in its grants. */
export interface Approval extends RowBase {
  kind: ApprovalKind | (string & {})
  subject: EntityRef | null
  /** Verb first, in reading order: its own words, and the records it names. */
  title: readonly (string | EntityRef)[]
  /** A person, or the role where nobody is named. */
  askedBy: EntityRef | Owner | null
  askedAt: string
  /** The message the ask came from. */
  from: { channel: Channel; at: string; href: string | null } | null
  expiresAt: string | null
  /** A value of the approval map. */
  state: string | null
  /** What the server wants seen before deciding, each with its tone: a margin under target, a paused creator, a first invoice. */
  flags: readonly { id: string; tone: Tone; text: string }[]
  /** The amount it is about, with its side. Drawn only for a viewer who sees that side. */
  amount: { cents: number | null; side: 'cost' | 'sell' | 'margin' | 'payout' } | null
  /** The subject changed since it was asked: how many changes. Approve waits until the detail was opened. */
  changedSince: number | null
  /** The subject is gone: only a rejection is left. */
  gone: boolean
}
/** One decision, one card: the kind, how long it has waited, a title that says what is asked, who asked, the evidence, the server's flags,
 *  and the three answers. Approve, Send back and Reject are drawn only where the server grants them. A person who may not decide reads who it
 *  waits on and may nudge. Sending back and rejecting ask for a note, which goes to the asker word for word. What a press asks before it goes
 *  is the server's card: an approval that sends, spends or loses something is never taken on the card alone. Where it stands outside a queue
 *  and has the focus, a, s, r and u are its own keys. */
export interface ApprovalCardProps {
  approval: Approval
  /** full: in the queue. compact: on the record and in a thread, with one line of evidence. phone: its answers in a bar at the foot. */
  form?: 'full' | 'compact' | 'phone'
  /** What the kind shows: prices, a line-up, an invoice, a run. Made by whoever knows the kind, from domain parts. */
  evidence?: ReactNode
  /** The full record of the subject. null: it has none to open. */
  href: string | null
  /** In the queue: the keyboard is on it and its detail is open beside it. */
  focused?: boolean
  /** Its detail was opened since the subject changed. */
  seen?: boolean
  /** null: it cannot be chosen for a batch. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  /** note: what was typed for a verb with a reason. */
  onVerb: (verb: 'approve' | 'sendBack' | 'reject' | 'nudge' | 'resubmit' | 'withdrawAsk' | 'retry', note: string | null) => void
  press?: Press | null
}
export interface ApprovalCardSkeletonProps { form?: ApprovalCardProps['form']; count?: number }
