import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { RecordRef } from '@/platform/messaging/logging/record-picker'

/** The records an entry is about, as a line of small chips: the kind's glyph and the name. Never people: owners and mentions are people already.
 *  about: the same the other way round, on a record: the open entries that name it, as mini entry chips under "Logged about this".
 *  A record a person cannot open shows the word of its kind and leads nowhere. Tags are put there by a person and by nothing else. None: not drawn. */
export type TagChipsProps =
  | { form?: 'records'; records: readonly RecordRef[]; /** A plain press opens the record's peek. Given: with Alt held it filters the list by that record. */ onFilter?: (record: RecordRef) => void; /** Given: each carries a way to take it out. */ onRemove?: (record: RecordRef) => void }
  | { form: 'about'; entries: readonly EntryLink[]; /** How many there are, where that is more than what was sent. */ total: number | null; /** Where all of them are. */ href: string | null; onOpen: (entry: EntryLink) => void }
