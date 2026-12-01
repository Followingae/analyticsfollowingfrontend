import type { List } from '@/platform/data/query'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'

/** One change of an entry. */
export interface EntryChange {
  id: string
  at: string
  by: Teammate | null
  /** Who, where no person is named: "the Account Manager", "a rule". */
  by_words: string
  /** Which field or step, as the server names it. One that is not known here is still drawn, with a plain glyph. */
  what: string
  before: string | null
  after: string | null
  /** Changes of one press carry one mark. */
  press: string
  /** A title or a text was edited: before and after can be compared. */
  diff: boolean
}
/** Everything that happened to an entry, newest first, down to how it was logged and where it was said. Several changes by one person within five
 *  minutes fold into one line that opens in place. A line with two texts opens what it was beside what it is. Nothing of it is ever deleted. */
export interface EntryHistoryProps {
  /** For a screen reader: "History of Request 1042". */
  label: string
  changes: List<EntryChange>
  /** tab: in the sheet. section: at the end of the page, and on paper with full dates. */
  form?: 'tab' | 'section'
}
/** The newest change as one line under the title: "Due moved by the Account Manager, 14:20". None: not drawn. */
export interface LastChangeProps { change: EntryChange | null }
export interface EntryHistorySkeletonProps { lines?: number }
