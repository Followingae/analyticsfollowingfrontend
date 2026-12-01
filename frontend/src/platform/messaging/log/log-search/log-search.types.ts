import type { EntryHit, LogEntry } from '@/platform/messaging/log/log-entry-row'

/** What was typed, read by fixed rules: typed filters as the Log's own keys (client, campaign, owner, label, kind, said, status, due), and the words
 *  that are left. "@" is an owner and "#" a label. Names stay text: the server finds whose they are. A number alone is that entry. */
export interface TypedSearch { set: Readonly<Record<string, string | readonly string[] | null>>; text: string; number: number | null }
/** Reads what was typed. No model: the same text always gives the same answer. now is the clock's, for "before:" and "after:". */
export type ReadSearch = (typed: string, now: number) => TypedSearch
/** The search of the Log, over a list: every key is the caller's at once, and the list follows. It also takes typed filters, and says under it what
 *  it understood. A number alone goes straight to that entry. */
export interface LogSearchProps {
  /** "Search the Log", on a record "Search this log". */
  label: string
  value: string
  onChange: (value: string) => void
  /** What was understood, as the caller applies it. Left out: the words alone are searched. */
  onTyped?: (typed: TypedSearch) => void
  /** Enter on a number. */
  onNumber?: (number: number) => void
  searching?: boolean
  found?: number | null
  /** The record it searches inside. */
  scope?: string | null
  page?: boolean
}
/** One result in the command bar: the kind's disc, the title with what was found marked, the client, the owner and the state. Enter opens its sheet. */
export interface LogSearchRowProps { entry: LogEntry; text: string; focused?: boolean; href: string; onOpen: () => void }
/** The line under a row that says where it was found when the row does not show it: "In the quote: ...". */
export interface LogSearchHitProps { hit: EntryHit; text: string }
export interface LogSearchRowSkeletonProps { count?: number }
