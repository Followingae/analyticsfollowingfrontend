import type { ReactNode } from 'react'
import type { Act, Press } from '@/platform/data/act'
import type { ListDef, ReadDef } from '@/platform/data/query'
import type { Kind } from '@/platform/lib/entity'
import type { LogEntry } from '@/platform/messaging/log/log-entry-row'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { EntryChange } from '@/platform/messaging/logging/entry-history'
import type { ToldHow } from '@/platform/messaging/logging/entry-status-menu'
import type { LogKind } from '@/platform/messaging/logging/kind-picker'
import type { LabelList } from '@/platform/messaging/logging/label-manager'
import type { Owners, Teammate } from '@/platform/messaging/logging/owner-picker'
import type { QuickSeed, SaidWords } from '@/platform/messaging/logging/quick-log'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'
import type { SaidChannel } from '@/platform/messaging/logging/source-tag'
import type { ThreadDefs } from '@/platform/messaging/threads/record-thread'
import type { VerbId } from '@/platform/state/verb'

/** One message of the original as it is kept: whose words, when, and who pasted it. A correction never touches the first words. */
export interface EntryQuote extends SaidWords { by: Teammate | null; added_at: string; correction: boolean }
/** A file of an entry. Its address is asked for when it is opened. role: it came as a file, with the quote or with a comment. */
export interface EntryFile { id: string; name: string; type: string; bytes: number; by: Teammate | null; at: string; role: string; pages?: number | null | undefined; seconds?: number | null | undefined; width?: number | null | undefined; height?: number | null | undefined }
/** Everything of one entry, with the server's own names. */
export interface LogEntryFull extends LogEntry {
  /** Who agreed it, or who said it: typed, and never matched to anybody. */
  who: string | null
  told_how: string | null
  told_at: string | null
  told_by: Teammate | null
  quotes: readonly EntryQuote[]
  records: readonly RecordRef[]
  /** What settled it. */
  resolved_by: readonly RecordRef[]
  files: readonly EntryFile[]
  follow_up_of: EntryLink | null
  follow_ups: readonly EntryLink[]
  /** What it was raised from. */
  from_ref: RecordRef | null
  following: boolean
  unread: number
  last_change: EntryChange | null
  deal: RecordRef | null
}
/** What every press on an entry names: the entry, and the version that was read. */
export interface EntryTarget { id: string; number: number; expected_version: string }
/** A field that was changed in place. Only what was touched is in it. */
export interface EntryEdit extends EntryTarget { kind?: LogKind; title?: string; my_take?: string | null; who?: string | null; client_id?: string; campaign_id?: string | null; said_on?: SaidChannel | null; said_group?: string | null; said_at?: string | null; owner_id?: string; due_at?: string }
/** What an entry can be asked and what can be done with it: definitions, so the sheet, the page and the chip's facts press the same things and none
 *  of them knows an address. One that is left out is not offered. */
export interface EntryDefs {
  entry: ReadDef<LogEntryFull>
  history: ListDef<EntryChange>
  thread: ThreadDefs
  owners: (text: string) => ReadDef<Owners>
  labels: ReadDef<LabelList>
  /** The kinds that may be named on an entry. */
  tagged: readonly Kind[]
  edit: Act<EntryEdit, unknown, 'editEntry'>
  setDue: Act<EntryTarget & { due_at: string }, unknown, 'setDue'>
  assign: Act<EntryTarget & { owner_id: string }, unknown, 'assign'>
  setLabels: Act<EntryTarget & { label_ids: readonly string[] }, unknown, 'setLabels'>
  setRecords: Act<EntryTarget & { records: readonly { kind: Kind; id: string }[] }, unknown, 'setRecords'>
  correctQuote: Act<EntryTarget & { quotes: readonly SaidWords[] }, unknown, 'correctQuote'>
  start: Act<EntryTarget, unknown, 'start'>
  waitOnClient: Act<EntryTarget, unknown, 'waitOnClient'>
  markDone: Act<EntryTarget & { happened: string | null; told_how: ToldHow | null }, unknown, 'markDone'>
  wontDo: Act<EntryTarget, unknown, 'wontDo'>
  reopen: Act<EntryTarget, unknown, 'reopen'>
  tellClient: Act<EntryTarget & { told_how: ToldHow }, unknown, 'tellClient'>
  nudge: Act<EntryTarget, unknown, 'nudge'>
  removeOwn: Act<EntryTarget, unknown, 'removeOwnEntry'>
  /** Leadership's, with a reason. */
  remove: Act<EntryTarget, unknown, 'removeEntry'>
  /** Links what settled it. */
  link?: Act<EntryTarget & { kind: Kind; ref_id: string }, unknown, 'linkResolved'>
  /** A request becomes something else: made by whoever owns what it becomes. */
  turnInto?: readonly { id: string; label: string; verb: VerbId; run: () => void; press?: Press | null }[]
  /** Opens the quick log: a follow-up, or "Log this" on a comment. */
  openQuick: (seed: QuickSeed) => void
  /** It was open for a second: what is new of it is read. */
  seen: () => void
}
/** One entry in a sheet beside its list: the kind and the number, the title, the facts, each of which turns into its control in place and is saved by
 *  itself, the quoted original whole, and two tabs, the thread with its field at the foot and the history. The header stands at once from the row
 *  that opened it. Who may not change a field reads it as text and the server's sentence as its tooltip. When somebody else changed it meanwhile
 *  a line says who and what, and what was typed stays. The body of a brief stands where the brief is the entry. */
export interface LogEntryPeekProps extends EntryDefs {
  /** The full page. */
  href: string
  tab: 'thread' | 'history'
  onTab: (tab: 'thread' | 'history') => void
  /** The entry is a brief's: its body, drawn under the facts. */
  body?: ReactNode
  /** The row behind it. Left out: there is no list behind it. */
  onStep?: (by: 1 | -1) => void
  /** The field of the thread takes the focus when it opens. */
  toThread?: boolean
  onClose: () => void
}
export interface LogEntryPeekSkeletonProps { /** What the row that opened it knew. */ seed?: Partial<LogEntry> | null }
/** What an entry adds to its hover peek: the first two lines of the original. None: not drawn. */
export interface LogEntryGlanceProps { quote: string | null }
