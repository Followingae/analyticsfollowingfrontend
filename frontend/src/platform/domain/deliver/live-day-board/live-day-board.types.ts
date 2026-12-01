import type { Allowed } from '@/platform/access/viewer'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press, Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'

/** One creator who is expected on the day. */
export interface LiveSeat extends RowBase {
  creator: TeamCreatorBrief
  /** Our own store: their latest post, or their profile picture. */
  photo: string | null
  slot: string | null
  /** A value of the live_day map. */
  state: string | null
  /** When they arrived, or when they were last heard of. */
  at: string | null
  /** How many minutes after their slot. null: they are not late. */
  lateBy: number | null
  lastMessageAt: string | null
}
export interface LiveDay {
  name: string
  venue: string | null
  starts: string
  client: EntityRef
  /** The client's own live page. */
  liveHref: string | null
  /** before: the doors are not open. wrapped: it is over and the figures stand still. */
  phase: 'before' | 'live' | 'wrapped'
  wrappedAt: string | null
  /** By the live_day map's states. null: not counted yet. */
  counts: Readonly<Record<'confirmed' | 'on_the_way' | 'arrived' | 'late' | 'out', number | null>>
  seats: readonly LiveSeat[]
  standbys: readonly (TeamCreatorBrief & Allowed)[]
}
/** The verbs of a day, on a seat or on a standby. */
export type LiveVerb = 'messageCreator' | 'markOnTheWay' | 'markArrived' | 'markNoShow' | 'recordCancel' | 'swapSeat' | 'offerSeat'
/** An event's day as it happens: five figures across the top, then a tile per creator with a band at its foot for the state, late ones first,
 *  and the standby list under them. It changes without a refresh, and a tile that changes state moves to its place. Nothing is sent to the
 *  client by itself. On an office screen it draws no controls. It holds no amount. */
export interface LiveDayBoardProps {
  read: Read<LiveDay>
  /** board: tiles. list: a row per creator, on a phone. */
  form?: 'board' | 'list'
  /** An office screen: nothing can be pressed. */
  wall?: boolean
  onVerb: (verb: LiveVerb, id: string) => void
  /** useAct().on, by the seat's or the standby's id. */
  presses?: Presses
}
/** One creator of the day: a photograph with the name and the slot on it, and a band at its foot with the state's glyph and word. A late one
 *  counts its minutes. One who is out stands without colour. */
export interface LiveDayTileProps {
  seat: LiveSeat
  form?: 'tile' | 'row'
  focused?: boolean
  /** Left out: nothing can be pressed. */
  onVerb?: (verb: LiveVerb) => void
  press?: Press | null
}
export interface LiveDayBoardSkeletonProps { form?: LiveDayBoardProps['form']; tiles?: number }
