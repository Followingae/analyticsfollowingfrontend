import type { EntityRef, Kind } from '@/platform/lib/entity'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'

/** A record as the Log and the threads name one. open false: this person cannot open it. Its name is then the word of its kind, "A booking",
 *  and it leads nowhere. */
export type RecordRef = EntityRef & { open: boolean }
interface Common {
  /** Its accessible name: "Records". */
  label: string
  /** The kinds that may be named here, in the order of their groups. */
  kinds: readonly Kind[]
  /** The client the entry is about: their records stand first. */
  client?: EntityRef | null
}
/** Any record a person may open, found by typing and named: a mark, the name, one fact. Grouped by kind, what belongs to the client and what was
 *  touched in the last week first. It asks ports.records and ports.labels: a record a person cannot open is never offered. Rows keep their place
 *  while it searches. inline: opened by a # at the caret, the list alone. chip: several at once, with checkboxes. */
export type RecordPickerProps = Common & (
  | { form: 'inline'; /** What was typed after the #. */ text: string; onChoose: (record: EntityRef) => void; /** Labels are the first group where one fits: the quick log only. */ onLabel?: (label: LogLabel) => void; /** Escape, or nothing fits. */ onDismiss: () => void }
  | { form?: 'chip'; value: readonly RecordRef[]; onChange: (records: readonly EntityRef[]) => void; /** The most that may be named. */ max?: number; blocked?: string | null; working?: string | false; error?: string | null })
