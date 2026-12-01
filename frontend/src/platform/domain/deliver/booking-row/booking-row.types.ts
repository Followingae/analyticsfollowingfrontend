import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { PickedLine } from '@/platform/domain/pricing/deliverable-picker'
import type { Owner } from '@/platform/state/define'
import type { VerbId } from '@/platform/state/verb'

/** One creator on one campaign. */
export interface Booking extends RowBase {
  creator: TeamCreatorBrief
  campaign: EntityRef
  client: EntityRef | null
  /** A value of the booking map. */
  state: string | null
  /** The promised time of this step has passed. */
  late: boolean
  /** Since when it is on this step. */
  since: string | null
  due: string | null
  /** Who the step waits on, where that is not the viewer. */
  waitingOn: Owner | null
  /** The one next action, where facts of the booking decide it. null: nothing is to be done. Left out: the map's own. */
  next?: VerbId | null
  deliverables: readonly PickedLine[]
  /** What was agreed with the creator. null: not agreed yet. Left out: not this viewer's to read. */
  costCents?: number | null
  sellCents?: number | null
  /** The creator's chat, and whether they wrote something nobody has read. */
  chat: { channel: Channel; unread: boolean } | null
  owner: EntityRef | null
  /** It was released: when, and why, in words. */
  dropped: { at: string; why: string | null } | null
}
/** One booking a row: the creator, the campaign where the list spans several, the next action as a sentence that begins with its verb, the
 *  stage bar, when it is due with both clocks, what they deliver, the amounts by role, the chat and its unread dot, the owner, and the one
 *  next action as a button. A released booking stands quiet and has no action. */
export interface BookingRowProps {
  row: Booking
  /** card: on a phone. */
  form?: 'row' | 'card'
  /** The list spans campaigns: the campaign and its client are drawn. */
  spans?: boolean
  /** The step of the booking in its campaign. */
  href: string
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  onVerb: (verb: VerbId) => void
  /** What useAct().on says of this row. */
  press?: Press | null
  menu?: ReactNode
}
export interface BookingRowSkeletonProps { form?: BookingRowProps['form']; count?: number }
export interface BookingColumnsOptions { /** The list spans campaigns: the campaign is a column. */ spans?: boolean }
