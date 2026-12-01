import type { ReactNode } from 'react'
import type { RowBase } from '@/platform/core/lists/data-table'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { LogKind } from '@/platform/messaging/logging/kind-picker'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'
import type { SaidOn } from '@/platform/messaging/logging/source-tag'
import type { VerbId } from '@/platform/state/verb'

/** Where a search found it: in the title, or in something the row does not show. */
export interface EntryHit { where: 'title' | 'take' | 'quote' | 'comment' | 'label' | 'record' | 'client'; text: string; /** In a comment: the role that wrote it. */ by: string | null }
/** One entry of the Log as a row, with the server's own names. id is its number as text. It holds no amount. */
export interface LogEntry extends RowBase {
  number: number
  kind: LogKind
  /** The person's own words. For an ask, what they need. */
  title: string
  my_take: string | null
  client: RecordRef
  /** null: General. */
  campaign: RecordRef | null
  labels: readonly LogLabel[]
  owner: Teammate | null
  due_at: string | null
  /** The due time moved by as long as it waited on the client. */
  late_at: string | null
  late: boolean
  /** It waits on the client: lateness is not counted. */
  paused: boolean
  /** A value of the log_entry map. null: a note or a decision. */
  state: string | null
  since: string | null
  comments: number | null
  has_quote: boolean
  /** The first line of the quote. */
  quote_hint: string | null
  logged_by: Teammate | null
  logged_at: string
  said: SaidOn | null
  /** The brief it stands for. */
  brief_id: string | null
  new_to_me: boolean
  urgent: boolean
  nudged_at: string | null
  /** The role that nudged. */
  nudged_by: string | null
  /** Why it will not be done. */
  why_not: string | null
  version: string
  hit?: EntryHit | null | undefined
}
/** One entry on two lines: the kind's disc, the ask in the person's own words, the client and the campaign, two labels; at its end the owner, the due
 *  time with how far away it is, the comments and the state. A note and a decision have no owner and no due: there stands where it was said and who
 *  logged it. New to the person: a dot and a heavier title. One nobody owns says so. One that waits on the client is paused and never late. A line
 *  under it says where a search found it. On a phone a pull to one side marks it done and to the other opens its state, and both stand in its menu. */
export interface LogEntryRowProps {
  entry: LogEntry
  /** row: in a list. compact: on one line. chase: with how late it is and one action. card: on a phone. */
  form?: 'row' | 'compact' | 'chase' | 'card'
  /** The list is one client's or one campaign's: what is the same for every row is not said again. */
  inside?: 'client' | 'campaign' | null
  href: string
  /** A plain press, where it opens in place. */
  onOpen?: () => void
  /** null: it cannot be chosen. */
  selected?: boolean | null
  onSelect?: (on: boolean, range: boolean) => void
  focused?: boolean
  /** The one next action, where facts of the list decide it. null: none. Left out: the map's own on a chase row, none elsewhere. */
  next?: VerbId | null
  onVerb?: (verb: VerbId) => void
  /** Given, on a phone: the pull that opens the state, and the press on the state. */
  onStatus?: () => void
  press?: Press | null
  menu?: ReactNode
  /** Written without a connection: it waits on this device, and a clock stands where its time would. */
  waiting?: boolean
}
export interface LogEntryRowSkeletonProps { form?: LogEntryRowProps['form']; count?: number }
/** A header over a group of rows: the client's tile, the owner's face, a label in its large form, or a word, each with its count. */
export interface LogGroupHeadProps { by: 'client' | 'owner' | 'label' | 'day' | 'kind'; /** "No owner", "No label", "Today", "Request". Left out where of says it. */ word?: string; of?: EntityRef | LogLabel | null; count: number | null }
export interface LogColumnsOptions { /** The list is one client's or one campaign's. */ inside?: LogEntryRowProps['inside'] }
