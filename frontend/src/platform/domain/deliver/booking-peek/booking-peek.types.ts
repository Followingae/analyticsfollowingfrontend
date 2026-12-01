import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { Booking } from '@/platform/domain/deliver/booking-row'
import type { DeliverableLine } from '@/platform/shared/review/deliverable-checklist'
import type { Visit } from '@/platform/shared/visits/visit-pass'
import type { VerbId } from '@/platform/state/verb'

/** One message of the tail of a creator's chat. */
export interface ChatLine { id: string; from: 'creator' | 'us' | 'agent'; text: string; at: string }
export interface BookingDetail extends Booking {
  /** When each stage was reached, by the booking map's states. */
  stops: Readonly<Partial<Record<string, string>>>
  /** What they agreed to, in the server's words without an amount, and how they said yes. */
  commitment: { terms: string; place: string | null; at: string | null; saidYes: { how: string; at: string } | null } | null
  lines: readonly DeliverableLine[]
  visit: Visit | null
  /** The last two messages, until when a free reply may be sent, and who holds the thread. */
  talk: { tail: readonly ChatLine[]; windowEnds: string | null; holder: 'agent' | 'person' | null } | null
  /** A seat of a casting: the place on the standby list. */
  standby: number | null
}
/** One booking in a sheet from the side, open while it is mounted and closed by Back: the creator, the campaign, the state, the whole stage bar
 *  with its dates, what they committed to and how they said yes, what they deliver, the visit, the tail of the chat with its reply window, and
 *  the amounts by role. Its foot holds the next action and Message. Releasing a slot is a request to leadership. A section without data is
 *  not drawn. Data null: no access, and nothing is drawn. */
export interface BookingPeekProps {
  read: Read<BookingDetail | null>
  /** booking: an agency booking. participant: of an App Campaign, with up to three tabs. seat: of a casting. */
  form?: 'booking' | 'participant' | 'seat'
  /** participant: the bodies of its second and third tab. */
  conversation?: ReactNode
  audience?: ReactNode
  /** The address of its full step. null: it has none. */
  href: string | null
  onVerb: (verb: VerbId) => void
  /** useAct().on: the pressed label and the error of each verb, by the booking's id. */
  presses?: Presses
  /** The booking before or after it in the list behind it. Left out: there is none. */
  onStep?: (by: 1 | -1) => void
  onClose: () => void
}
export interface BookingPeekSkeletonProps { form?: BookingPeekProps['form'] }
