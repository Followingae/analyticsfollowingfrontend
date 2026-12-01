import type { Allowed } from '@/platform/access/viewer'

/** The state of a brief, drawn with the core StatusChip from the brief map and from nothing else: a client reads the client's words, the team
 *  the team's, and the yours dot stands for whoever must take a new brief. A value nobody knows is not drawn for a client. */
export interface BriefStatusChipProps {
  /** A value of the brief map. */
  state: string | null
  form?: 'chip' | 'dot'
  /** Since when it is in this state, for the tooltip. */
  since?: string | null
  /** The brief it stands on: where the server said whose it is, the yours dot follows that. */
  row?: Allowed | null
}
