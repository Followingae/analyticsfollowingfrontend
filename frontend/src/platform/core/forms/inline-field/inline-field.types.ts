import type { ReactNode } from 'react'
import type { Press } from '@/platform/data/act'

/** One value that becomes its control where it stands: a press, Enter or F2 opens it, Enter or leaving it saves, Escape puts it back.
 *  A value a role may not change stays text and offers nothing. What a failed save says stands under it. */
export interface InlineFieldProps {
  /** What the value is, for its name: "Campaign name". */
  label: string
  /** The value as it is read. */
  children: ReactNode
  /** The control it becomes. done: call when it was saved or left. null: this person may not change it. */
  edit: ((done: () => void) => ReactNode) | null
  /** What useAct().on says of its save. */
  press?: Press | null
}
