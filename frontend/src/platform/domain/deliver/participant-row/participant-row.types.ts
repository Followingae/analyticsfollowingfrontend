import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'

/** One creator in an App Campaign. */
export interface Participant extends RowBase {
  creator: TeamCreatorBrief
  /** A value of the participant map. */
  state: string | null
  appliedAt: string | null
  approvedAt: string | null
  /** What the campaign's kind asks of them besides content, and whether it happened. */
  fulfilment: { kind: 'visit' | 'voucher' | 'product' | 'code'; done: boolean; at: string | null } | null
  delivered: number | null
  toDeliver: number | null
  /** What CampaignManager is doing on their thread. */
  thread: 'talking' | 'yours' | 'flagged' | null
  /** Why the application was refused before anybody decided: the server's sentence. */
  refused: string | null
}
/** A booking row tuned for an App Campaign: the creator with the dot, when they applied or were approved, the state, what the kind of campaign
 *  asks of them, how much is delivered, and what CampaignManager is doing on their thread. An applicant who waits has the two answers on the
 *  row, the only two a row ever has. With every seat filled Approve says why it cannot be pressed. */
export interface ParticipantRowProps {
  row: Participant
  form?: 'applicant' | 'active' | 'finished'
  href: string
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  onVerb: (verb: 'approveApplicant' | 'declineApplicant' | 'takeOver' | 'handBack' | 'messageCreator') => void
  press?: Press | null
  menu?: ReactNode
}
export interface ParticipantRowSkeletonProps { count?: number }
