import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'

/** The one step from a brief to finding creators for it. Without a round: "Start sourcing", for whoever the server grants it, behind a confirm
 *  that names the client and the brief. With one: a quiet way into it, with its name and its counts, for everybody who may see it. One round
 *  per brief: a second brief of the same client gets its own and never writes over the first. Neither a grant nor a round: nothing is drawn. */
export interface BriefToSourcingActionProps {
  brief: EntityRef
  client: EntityRef
  /** The brief's grants. */
  row?: Allowed | null
  /** The round that was started for this brief, and how far it is. null: none yet. */
  round: { ref: EntityRef; href: string; found: number | null; priced: number | null } | null
  onStart: () => void
  press?: Press | null
}
