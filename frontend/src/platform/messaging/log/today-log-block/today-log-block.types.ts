import type { Act } from '@/platform/data/act'
import type { ReadDef } from '@/platform/data/query'
import type { EntryTarget } from '@/platform/messaging/log/log-entry-peek'
import type { LogEntry } from '@/platform/messaging/log/log-entry-row'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'

/** An entry the person logged that moved since they last looked. */
export interface MovedEntry { entry: EntryLink; to: 'waiting_on_client' | 'done' | 'wont_do'; at: string; by: Teammate | null }
/** What Today says of the Log. The server has taken every amount out of every word of it: Today has none. */
export interface TodayLog {
  overdue: number
  due_today: number
  new_to_me: number
  /** Leadership's. null: not theirs. */
  overdue_team: number | null
  overdue_team_oldest_at: string | null
  overdue_rows: readonly LogEntry[]
  due_rows: readonly LogEntry[]
  new_rows: readonly LogEntry[]
  changed: readonly MovedEntry[]
  next: EntryLink | null
}
export type TodayLogCount = 'overdue' | 'due_today' | 'new_to_me' | 'overdue_team'
/** The Log on Today: three counters, each a way into its view, up to six rows of the one that is chosen, what moved of the things the person logged,
 *  and the way to all of them. Leadership have a fourth. Overdue carries a dot above zero and nothing else is coloured. Nothing due: the one calm
 *  line, and only after a read that succeeded. A failed read says so with Try again. */
export interface TodayLogBlockProps {
  today: ReadDef<TodayLog>
  done: Act<EntryTarget & { happened: string | null; told_how: null }, unknown, 'markDone'>
  start: Act<EntryTarget, unknown, 'start'>
  /** Takes a brief. Left out: not offered. */
  take?: Act<{ id: string }, unknown, 'takeBrief'>
  count: TodayLogCount
  onCount: (count: TodayLogCount) => void
  /** The view of the Log a counter stands for. */
  href: (count: TodayLogCount) => string
  onOpen: (entry: EntryLink | LogEntry) => void
}
export interface TodayLogBlockSkeletonProps { counters?: 3 | 4 }
