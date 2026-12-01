import type { Press } from '@/platform/data/act'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { Owner } from '@/platform/state/define'

/** One booking that ended before it was delivered. */
export interface Casualty extends RowBase {
  creator: TeamCreatorBrief
  campaign: EntityRef
  booking: EntityRef
  endedBy: 'creator' | 'brand' | 'us' | 'system'
  endedAt: string | null
  /** How long before the time notice was given. */
  noticeHours: number | null
  /** In the words of whoever gave it. */
  reason: string | null
  /** What follows for the creator. paused and off_lists are states of the creator map. until: the day a pause ends. */
  consequence: { is: 'none' | 'paused' | 'off_lists'; until: string | null }
  /** It counts against the creator. Only what the creator ended ever does. */
  counts: boolean
  /** What became of the seat: somebody took it, or it is still open. null: not known, or it had none. */
  seat: { is: 'refilled'; by: EntityRef } | { is: 'open' } | null
  lifted: { by: Owner; at: string; why: string } | null
  /** The release was asked for and is still to be decided. */
  awaiting: boolean
}
/** One back-out a row: the creator, the campaign, who ended it, the notice, the reason in quotation marks, what follows for the creator, and
 *  whether the seat was filled again. Lifting what follows is a decision with a reason, offered only where the server grants it. */
export interface CasualtyRowProps {
  row: Casualty
  /** line: inside a reliability panel, without the creator. */
  form?: 'row' | 'line'
  /** Where it opens: the booking. null: it opens nothing. */
  href: string | null
  onOpen?: () => void
  focused?: boolean
  onLift?: () => void
  press?: Press | null
}
export interface CasualtyRowSkeletonProps { count?: number }
