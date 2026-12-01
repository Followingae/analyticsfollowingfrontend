import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { ReliabilitySummary } from '@/platform/domain/creators/reliability-dot'
import type { Owner } from '@/platform/state/define'

/** How a commitment ended. ended_by_us covers what we, a client or the system ended, and never counts against the creator. */
export type CommitmentOutcome = 'open' | 'on_time' | 'late_content' | 'cancelled_early' | 'cancelled_late' | 'no_show' | 'ended_by_us'
/** One thing a creator said yes to, and what became of it. */
export interface Commitment {
  id: string
  booking: EntityRef
  client: EntityRef | null
  campaign: EntityRef | null
  /** What they committed to: when, and what they deliver, in the server's words. An amount is never inside it. */
  terms: string
  /** What they are paid for it. Drawn only for a viewer who sees that side. */
  cashCents?: number | null
  /** How they said yes, in the server's words, and when. */
  saidYes: { how: string; at: string } | null
  outcome: CommitmentOutcome
  endedBy: 'creator' | 'brand' | 'us' | 'system' | null
  /** How long before the time they gave notice. */
  noticeHours: number | null
  /** The seat was filled again. null: not known, or it does not apply. */
  refilled: boolean | null
}
export interface Reliability extends Allowed {
  summary: ReliabilitySummary
  commitments: number | null
  delivered: number | null
  /** A share of 100. */
  onTime: number | null
  cancellations: number | null
  noShows: number | null
  /** Oldest first. */
  record: readonly Commitment[]
  /** paused: until a day. off_lists: until somebody lifts it. */
  hold: { is: 'paused' | 'off_lists'; until: string | null; why: string | null; by: Owner | null } | null
  lifted: { by: Owner; at: string; why: string } | null
}
/** A creator's track record: one small square per booking, oldest first, in the tone of how it ended, then the figures, then one line per
 *  commitment with what they agreed to, how they said yes, and how it ended. A pause stands as a line at the top. Lifting one is a decision
 *  with a reason, offered only where the server grants it. No history: nothing is drawn, here and on a peek. */
export interface ReliabilityPanelProps {
  read: Read<Reliability | null>
  /** condensed: the strip of squares and one line of words. */
  form?: 'full' | 'condensed'
  /** Given: a square and a line open their booking. */
  onOpen?: (booking: EntityRef) => void
  /** Lifts the pause: the reason is asked by the confirm. */
  onLift?: () => void
  press?: Press | null
}
export interface ReliabilityPanelSkeletonProps { form?: ReliabilityPanelProps['form'] }
