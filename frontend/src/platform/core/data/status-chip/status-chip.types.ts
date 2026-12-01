import type { Allowed } from '@/platform/access/viewer'
import type { StateMap } from '@/platform/state/define'
import type { VerbId } from '@/platform/state/verb'

/** A state the server sent is any string. One written in code must be a state of the map, or it does not compile. */
export type StateOf<S extends string, V extends string | null> = string extends V ? V : V extends S | null ? V : never
/** A state, drawn from its map and from nothing else: label, tone, glyph, the yours dot, the late mark and the tooltip "With Talent, 3 days".
 *  On a surface that is not the console it draws the client's label, and nothing where the map has no word for a client.
 *  For the team a value nobody knows reads "Unknown" and is reported once. */
export interface StatusChipProps<S extends string = string, V extends string | null = string | null> {
  map: StateMap<S>
  state: V & StateOf<S, V>
  /** The promised time has passed. Lateness is never a state of its own. */
  late?: boolean
  /** Since when it is in this state, for the tooltip. */
  since?: string | null
  /** chip: the lozenge. dot: a dot and the label, for dense tables. quiet: the label alone, where the state is context and not news. */
  form?: 'chip' | 'dot' | 'quiet'
  size?: 'md' | 'sm'
  /** The row it belongs to: where the server said whose it is, the yours dot follows that. */
  row?: Allowed | null
  /** Over a photograph. */
  onPhoto?: boolean
  /** In a RecordHeader only: the chip is a button that opens the moves the map allows and the server grants, one line per target and verb. */
  onMove?: (to: S, verb: VerbId) => void
}
