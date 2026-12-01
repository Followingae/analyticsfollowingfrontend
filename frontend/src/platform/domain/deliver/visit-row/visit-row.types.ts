import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { Visit } from '@/platform/shared/visits/visit-pass'

/** One visit, as the team's lists show it. */
export interface VisitLine extends RowBase, Omit<Visit, 'id' | 'creator' | 'can' | 'blocked' | 'mine'> {
  creator: TeamCreatorBrief
  /** The slot has begun and nobody checked in. */
  lateToSlot: boolean
  /** Until when the content is due after the visit. */
  contentDue: string | null
}
/** One visit a row, led by its time: the creator, the venue, the state, how it was recorded, and the one action that fits the state.
 *  A check-in changes the row without a refresh. */
export interface VisitRowProps {
  row: VisitLine
  /** block: the same facts inside an event of the calendar. */
  form?: 'row' | 'block'
  /** The booking it belongs to. */
  href: string
  onOpen?: () => void
  focused?: boolean
  onVerb: (verb: 'recordVisit' | 'offerTime' | 'releaseVisit' | 'decideReport') => void
  press?: Press | null
}
export interface VisitRowSkeletonProps { count?: number }
