import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { LastReminder } from '@/platform/domain/review/remind-client-button'
import type { ReviewItem } from '@/platform/shared/review/review-item-card'

/** One client and what waits with them. */
export interface ChaseClient {
  client: EntityRef
  manager: EntityRef | null
  waiting: number
  /** How many working days the oldest has waited. */
  oldestDays: number | null
  late: number
  last: LastReminder | null
  /** They asked to talk: these stand first, each with the Log entry it raised. */
  talk: readonly { item: string; entry: EntityRef }[]
  /** Late ones and those due today first. */
  items: readonly ReviewItem[]
}
/** The head of one client's group in the chase: their tile, their name, the account manager's face, and their figures in words. */
export interface ChaseGroupHeadProps {
  group: Omit<ChaseClient, 'items'>
  /** At its end: the way to remind them. */
  action?: ReactNode
}
/** What waits with clients, by client: each group under its head, each piece a row with when it is due on the team's side, the creator's own
 *  clock, the last chase, and its actions. today: the five that are most late, with a way to all of them, for a block on Today. Nothing
 *  waiting: nothing is drawn, and the calm line is the template's to say. */
export interface ReviewChaseListProps {
  read: Read<readonly ChaseClient[]>
  /** client: grouped by client. manager: by account manager. today: a block of five. */
  form?: 'client' | 'manager' | 'today'
  /** The reviewer's address of a piece, for the team. */
  href: (item: ReviewItem) => string
  /** today: where all of them are. */
  allHref?: string
  onVerb: (verb: 'remindClient' | 'recordAnswer' | 'openPage', target: { client: EntityRef; item: ReviewItem | null }) => void
  /** useAct().on, by the piece's or the client's id. */
  presses?: Presses
  /** The row the keyboard is on. */
  focus?: string | null
}
export interface ReviewChaseListSkeletonProps { form?: ReviewChaseListProps['form']; groups?: number }
