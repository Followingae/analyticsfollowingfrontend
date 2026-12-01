import type { ReactNode } from 'react'
import type { EntryDefs } from '@/platform/messaging/log/log-entry-peek'

/** One entry on a page of its own, at the measure of a document: what a push, the digest and a copied link open, and what is printed. It is the body
 *  under the record's header, which is the template's: the facts, the original with its screenshots at their own size, the thread, and the
 *  history as a quiet list. It is edited in place as in its sheet. On paper: no field, every time with its full date, the whole history. */
export interface LogEntryPageProps extends EntryDefs {
  /** The entry is a brief's: its body, drawn under the facts. */
  body?: ReactNode
  /** The message a link points at. */
  at?: string | null
}
export interface LogEntryPageSkeletonProps { facts?: number }
