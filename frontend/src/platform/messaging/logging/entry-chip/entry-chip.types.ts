import type { EntityRef } from '@/platform/lib/entity'
import type { LogKind } from '@/platform/messaging/logging/kind-picker'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'

/** As much of an entry as is needed to name it somewhere else. id is its number as text. */
export interface EntryLink {
  id: string
  number: number
  kind: LogKind
  title: string
  /** A value of the log_entry map. null: a note or a decision. */
  state: string | null
  owner: Teammate | null
  due_at: string | null
  late: boolean
}
/** The entry a line became. Some answers know all of it, and some only what it is called, "Request 1042", and where it is. */
export type LoggedAs = EntryLink | EntityRef
/** An entry named inside something else: the kind's glyph, "Request 1042", the owner's face, the due time and the state's word, on the wash of its
 *  state. Late says how late. Done carries a check and its due struck out. mini: the kind and the number alone, inside a sentence. logged: under
 *  the comment or the email it was logged from, "Logged as Request 1042". A press opens it, and after a moment of hover its facts. */
export type EntryChipProps =
  | { form?: 'full'; entry: EntryLink; /** The caller opens it in place. Left out: the press follows its address. */ onOpen?: (entry: EntryLink) => void }
  | { form: 'mini' | 'logged'; entry: LoggedAs; onOpen?: (entry: LoggedAs) => void }
