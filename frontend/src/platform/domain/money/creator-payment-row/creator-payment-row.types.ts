import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { PickedLine } from '@/platform/domain/pricing/deliverable-picker'
import type { VerbId } from '@/platform/state/verb'

/** What a creator is owed for one booking. Bank details are never in it. */
export interface Payable extends RowBase {
  creator: TeamCreatorBrief
  campaign: EntityRef
  booking: EntityRef | null
  deliverables: readonly PickedLine[]
  /** What was agreed for this booking. */
  agreedCents?: number | null
  paidCents?: number | null
  /** The creator's cost on file, where it differs from what was agreed. */
  onFileCents?: number | null
  due: string | null
  late: boolean
  /** A value of the payable map. */
  state: string | null
  /** Which instalment of how many. */
  instalment: { index: number; of: number } | null
  run: EntityRef | null
  /** Why it cannot be paid, in the server's words. */
  blockedWhy: string | null
}
/** One payment to a creator a row: the creator, the campaign, what it is for, the agreed amount, how much is paid as a small track with what is
 *  left, when it is due, the state, and why it is blocked where it is. Approving and marking paid are leadership's, each through its confirm. */
export interface CreatorPaymentRowProps {
  row: Payable
  /** run: a line inside a payout run, included or blocked. */
  form?: 'row' | 'run'
  /** The money block of the booking. null: it opens nothing. */
  href: string | null
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  onVerb?: (verb: VerbId) => void
  press?: Press | null
  menu?: ReactNode
}
/** The heading of one creator's payments, with what they are owed in all. */
export interface CreatorPaymentGroupProps { creator: TeamCreatorBrief; owedCents?: number | null; count: number }
export interface CreatorPaymentRowSkeletonProps { count?: number }
