import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { VerbId } from '@/platform/state/verb'

/** Everything that can be done with one thing, behind three dots that are always visible: open, edit, share, change state, then what destroys, in the
 *  order of the verbs' groups. A verb the server does not grant is not listed. One that cannot be pressed now is listed with its reason.
 *  The row menu, the right-click menu, a record's More and the command bar draw one list. */
export interface RowMenuProps {
  /** What it belongs to, for its name: "Actions for Sara Haddad". */
  of: string
  /** In menu order. */
  verbs: readonly VerbId[]
  /** The row's grants and blocks. */
  row?: Allowed | null
  onVerb: (verb: VerbId) => void
  /** What useAct().on says of this row. */
  press?: Press | null
  size?: 'sm' | 'md'
}
