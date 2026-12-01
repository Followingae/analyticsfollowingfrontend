import type { Change } from '@/platform/data/confirm-spec'

/** What changed, one line per field: the name, what it was, an arrow, what it is. A state is drawn as two chips, a time as a time, a name as a link,
 *  an amount as Money with its side, so a field the viewer may not see is not listed and not counted. Nothing in it is turned into text of its own.
 *  from null: it is new. to null: it was removed. */
export interface ChangeDiffProps {
  changes: readonly Change[]
  /** stacked: one change a line. compact: the first few, then "+4 more", which opens in place. inline: one change inside a sentence. */
  form?: 'stacked' | 'compact' | 'inline'
  /** compact: how many stand before "+4 more". */
  show?: number
}
