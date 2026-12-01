import type { Allowed } from '@/platform/access/viewer'
import type { LoggedAs } from '@/platform/messaging/logging/entry-chip'
import type { QuickSeed } from '@/platform/messaging/logging/quick-log'

/** "Log this" on a comment, a client's email, a creator's message and a row of the desk. It opens the quick log already filled, with the words as
 *  the quoted original, and creates nothing: only the person's own press in there does. What was logged already opens its entry instead, with
 *  "Log another" beside it. It stands on no line of an agent and on no line of the system. */
export interface LogThisActionProps {
  /** What the quick log is opened with. null: there is nothing here that can be logged, and nothing is drawn. */
  seed: QuickSeed | null
  /** The entry it became. */
  logged: LoggedAs | null
  /** glyph: in the bar over a row. button: in the foot of a sheet. line: in a sheet of actions on a phone. */
  form?: 'glyph' | 'button' | 'line'
  /** The grants of what it stands on. */
  row?: Allowed | null
}
/** The same press for a key: opens the entry where there is one, the quick log where there is none, and does nothing without a seed. */
export type UseLogThis = () => (seed: QuickSeed | null, logged: LoggedAs | null) => void
