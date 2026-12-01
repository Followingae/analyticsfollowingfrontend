import type { Offer } from '@/platform/access/viewer'
import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreator } from '@/platform/domain/creators/team-creator-card'
import type { CreatorPeekData } from '@/platform/shared/creators/creator-peek'
import type { VerbId } from '@/platform/state/verb'

/** One of a creator's last bookings, and how it ended. */
export interface LastBooking { booking: EntityRef; client: EntityRef | null; campaign: EntityRef | null; outcome: 'on_time' | 'late' | 'backed_out' | null; at: string | null }
export interface TeamCreatorPeekData extends CreatorPeekData, Omit<TeamCreator, keyof CreatorPeekData> {
  /** Up to three deliverables. Each amount is drawn by side. */
  rates: readonly { deliverable: DeliverableKey; costCents?: number | null; sellCents?: number | null }[]
  /** The last three, newest first. */
  bookings: readonly LastBooking[]
  /** Whether a number is on file. The number itself is never in a peek. */
  phone: boolean | null
}
/** CreatorPeek with its sections filled for the team: the dot, the flags, the rates of the viewer's side, the last three bookings with how they
 *  ended, the owner, and the line of a pause with the way to lift it. The body of the creator kind in every peek of the console. */
export interface TeamCreatorPeekProps {
  read: Read<TeamCreatorPeekData | null>
  form?: 'card' | 'sheet' | 'inline'
  /** From offers(): Open, Add to list, Add to proposal, Message. One that cannot be pressed now says why. */
  actions?: readonly Offer[]
  onAct?: (verb: VerbId) => void
  onOpenPost?: (id: string) => void
}
export interface TeamCreatorPeekSkeletonProps { form?: TeamCreatorPeekProps['form'] }
