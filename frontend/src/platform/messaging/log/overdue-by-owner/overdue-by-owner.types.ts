import type { ReactNode } from 'react'
import type { Presses } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { LogEntry } from '@/platform/messaging/log/log-entry-row'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'
import type { VerbId } from '@/platform/state/verb'

/** One person and what of theirs is late. No owner: the entries nobody has taken, late or not, so none of them is out of sight. */
export interface OverdueGroup {
  owner: Teammate | null
  /** No owner: the role that could take them. */
  open_role: string
  n: number
  oldest_late_at: string | null
  nudged_at: string | null
  /** Who stands in while they are away. */
  cover: Teammate | null
  rows: readonly LogEntry[]
}
/** The late entries by who owns them: the ones nobody owns first, then by each owner's oldest. */
export interface OverduePage { groups: readonly OverdueGroup[]; total: number; as_of: string }
/** The head of one owner's group: the face, the name and the role, the count, how late the oldest is, and at its end the one action. Somebody who is
 *  away says so with their cover. */
export interface OverdueGroupHeadProps { group: Omit<OverdueGroup, 'rows'>; action?: ReactNode; /** On a phone: it opens its rows. */ open?: boolean; onOpen?: () => void }
/** Late entries by their owners. One nudge a day: what was nudged says when and offers none. Nudging rings the owner and writes a comment, and never
 *  sends a message outside. Nobody late: the one calm line, after a read that succeeded. It never ranks people. */
export interface OverdueByOwnerProps {
  read: Read<OverduePage>
  scope: 'team' | 'accounts' | 'mine'
  href: (entry: LogEntry) => string
  onOpen: (entry: LogEntry) => void
  onVerb: (verb: VerbId, entry: LogEntry) => void
  /** Nudges the whole group, or moves it to the cover. */
  onGroup: (verb: 'nudge' | 'assign', group: OverdueGroup) => void
  /** The one action of a row. null: none now. Left out: giving it to somebody where nobody owns it, a new time on one's own, a nudge on somebody
   *  else's that was not nudged today. */
  next?: (entry: LogEntry) => VerbId | null
  presses?: Presses
  /** The row the keyboard is on. */
  focus?: string | null
}
export interface OverdueByOwnerSkeletonProps { groups?: number }
