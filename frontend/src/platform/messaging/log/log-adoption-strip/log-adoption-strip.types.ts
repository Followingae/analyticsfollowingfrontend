import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

/** How much was logged against one client, by week. Never about a person. */
export interface ClientWeeks {
  client: EntityRef
  /** They have a live campaign. */
  live: boolean
  /** Oldest first, each with its Monday as a UAE day. A week without an entry is there with 0: it was counted. */
  weeks: readonly { monday: string; n: number }[]
  this_week: number
  last_week: number
}
/** Entries logged against each client, week by week: the client's tile and name, a column a week with the present one filled, and this week's count
 *  beside the last. A client with live work and nothing logged this week shows its zero with a dot. It counts clients and never people. A press
 *  on a column opens the Log for that client and week. No rows: nothing is drawn. On a phone each client is one line with a small curve. */
export interface LogAdoptionStripProps {
  read: Read<readonly ClientWeeks[]>
  href: (client: EntityRef, monday: string) => string
}
export interface LogAdoptionStripSkeletonProps { clients?: number; weeks?: number }
