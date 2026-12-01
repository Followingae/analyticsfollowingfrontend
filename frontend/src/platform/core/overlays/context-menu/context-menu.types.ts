import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { VerbId } from '@/platform/state/verb'

/** The row menu of a thing, opened at the pointer by a right click, with "Open in a new tab" and "Copy link" first. On touch a long press opens
 *  the row menu instead. A right click on a chosen row acts on everything that is chosen, and says so in its first line. */
export interface ContextMenuProps {
  /** What it belongs to: "Sara Haddad". */
  of: string
  verbs: readonly VerbId[]
  row?: Allowed | null
  onVerb: (verb: VerbId) => void
  /** The thing's own address. */
  href?: string | null
  /** How many rows are chosen, where the row under the pointer is one of them. */
  chosen?: number
  /** What it is opened on. */
  children: ReactNode
}
