import type { EntityRef } from '@/platform/lib/entity'
import type { PickedLine } from '@/platform/domain/pricing/deliverable-picker'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** The line-up of one proposal, summed up. */
export interface Lineup {
  proposal: EntityRef
  /** Up to eight creators. */
  faces: readonly EntityRef[]
  creators: number
  bands: Readonly<Partial<Record<SizeBandKey, number>>>
  /** Everything they deliver together. */
  deliverables: readonly PickedLine[]
  /** What the client did so far. null: they have not begun. */
  choices: { picked: number; declined: number; unseen: number } | null
  /** Totals, drawn by side. */
  costCents?: number | null
  sellCents?: number | null
  /** The target margin, in percent. */
  target?: number | null
  /** What blocks sending: creators whose figures are still measured, who have no price that can be sold, who are paused. */
  analysing: number
  unpriced: number
  paused: number
}
/** The shape of a proposal's line-up: the faces, the bands with their counts, what is delivered in all, the totals by role, and how far the
 *  client has chosen. It says what blocks sending: no creator goes on a client's proposal before their figures are complete. */
export interface ProposalLineupCardProps {
  lineup: Lineup
  /** compact: one line of faces and counts. unfurl: for a link in a message. */
  form?: 'full' | 'compact' | 'unfurl'
  /** The proposal. null: it opens nothing. */
  href: string | null
}
export interface ProposalLineupCardSkeletonProps { form?: ProposalLineupCardProps['form'] }
