import type { ReactNode } from 'react'
import type { Platform } from '@/platform/bridge/deliverables'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { LogEntry, LogEntryRowProps } from '@/platform/messaging/log/log-entry-row'
import type { BriefDocument } from '@/platform/shared/briefs/brief-review'

/** What the brief of an entry says in one line. */
export interface BriefLine {
  brief: EntityRef
  /** A value of the brief map. */
  state: string | null
  barter: boolean | null
  /** Their budget. The server sends it to whoever sees the sell side, and to nobody else. */
  budgetCents?: number | null
  platforms: readonly Platform[]
  /** When it is to go live, as the client said it. */
  goLive: string | null
  /** Who sent it, on the client's side. */
  sentBy: string | null
  /** They asked to change it after it was sent: their words. */
  asked: { text: string; at: string } | null
}
/** The entry a brief raised. One brief is one entry, always: a change or a second sending adds to it and makes no second one. row: an entry of the
 *  Log whose glyph is the brief's and whose second line says what they want. body: the brief itself, read by the team, for the sheet and the page
 *  of the entry, with the way to find creators for it at its foot. The budget is drawn by role. */
export type BriefInboxEntryProps =
  | ({ form?: 'row'; line: BriefLine } & Omit<LogEntryRowProps, 'form'>)
  | { form: 'body'; entry: LogEntry; line: BriefLine; document: Read<BriefDocument>; /** Taking it, or starting to find creators: made by whoever knows the round. */ foot?: ReactNode }
export interface BriefInboxEntrySkeletonProps { form?: BriefInboxEntryProps['form']; count?: number }
