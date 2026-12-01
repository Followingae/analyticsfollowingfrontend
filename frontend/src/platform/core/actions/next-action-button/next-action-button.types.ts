import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { StateMap } from '@/platform/state/define'
import type { VerbId } from '@/platform/state/verb'

/** The one next action of a record: the map's `next` at this state, drawn only when the server grants it. Where it cannot be pressed now
 *  it says why. A person who may only prepare it reads "Send for approval". */
export interface NextActionButtonProps<S extends string = string> {
  map: StateMap<S>
  state: string | null
  late?: boolean
  /** The row it stands on: its grants, its blocks. */
  row?: Allowed | null
  /** Left out: the map's own next action. A verb: this one, where the right step depends on facts of the row. null: nothing is to be done, nothing is drawn. */
  next?: VerbId | null
  onPress: (verb: VerbId) => void
  /** What useAct().on says of this row: the pressed label, then done for a moment, or the error. */
  press?: Press | null
  /** primary only where it is the view's one primary. */
  kind?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  /** Very narrow rows: the glyph alone, the label as its name. */
  iconOnly?: boolean
}
