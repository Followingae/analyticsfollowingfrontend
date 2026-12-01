import type { Presses } from '@/platform/data/act'
import type { ListDef, ReadDef } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { MailLine } from '@/platform/messaging/inbox/email-message'
import type { LogEntry } from '@/platform/messaging/log/log-entry-row'
import type { CampaignChip } from '@/platform/messaging/log/log-filters'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'
import type { VerbId } from '@/platform/state/verb'

/** What the log of one record holds before anything is asked for: its counts, the last decisions of a campaign, the campaigns of a client, and the
 *  open entries by their due time. */
export interface LogTabData {
  open: number
  waiting: number
  done_30d: number
  new_to_me: number
  /** General first. A client's only. */
  campaigns: readonly CampaignChip[]
  /** The newest five decisions. A campaign's only. */
  agreed: readonly LogEntry[]
  rows: readonly LogEntry[]
  /** There are more open ones than these. */
  more: boolean
}
/** What the person narrowed it to. It is in the record's address, under keys of its own. */
export interface LogTabView { segment: 'entries' | 'email'; view: 'open' | 'waiting' | 'closed' | 'all'; campaign: string | null; text: string }
/** The log of a client or a campaign, read from the top: three counts, the line that logs something about it, on a campaign what was agreed, the open
 *  entries by their due time, then everything that was finished, by day, newest first. Email is the other half where the record has one: what was
 *  sent from it and what came back. Nothing logged yet: the line alone, without a picture and without a word. A figure the server did not send is
 *  not drawn, and never a zero. */
export interface LogTabProps {
  of: EntityRef
  tab: ReadDef<LogTabData>
  closed: (view: LogTabView) => ListDef<LogEntry>
  /** Left out: the record has no email of its own. */
  mail?: (text: string) => ListDef<MailLine>
  view: LogTabView
  onView: (view: LogTabView) => void
  /** Opens the quick log with the record already in it. */
  onLog: () => void
  openQuick: (seed: QuickSeed) => void
  /** The entry's own address, for a new tab. */
  href: (entry: LogEntry) => string
  onOpen: (entry: LogEntry) => void
  onOpenMail?: (mail: MailLine) => void
  onVerb: (verb: VerbId, entry: LogEntry) => void
  presses?: Presses
}
export interface LogTabSkeletonProps { rows?: number }
