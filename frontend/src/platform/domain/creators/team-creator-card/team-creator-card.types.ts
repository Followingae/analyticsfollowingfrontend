import type { Allowed } from '@/platform/access/viewer'
import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { EntityRef } from '@/platform/lib/entity'
import type { CreatorFlag } from '@/platform/domain/creators/creator-flags'
import type { ReliabilitySummary } from '@/platform/domain/creators/reliability-dot'
import type { CreatorSource } from '@/platform/domain/creators/source-badge'
import type { CreatorBrief, CreatorCardProps, CreatorFacts } from '@/platform/shared/creators/creator-card'

/** The least the team's rows need of a creator: a face, a handle, a count and the dot. */
export interface TeamCreatorBrief extends CreatorBrief { reliability: ReliabilitySummary | null }
/** What the team knows of a creator beyond what anybody may see. An amount the server did not send is left out, and is then drawn for nobody. */
export interface TeamCreator extends CreatorFacts, Allowed {
  reliability: ReliabilitySummary | null
  sources: readonly { key: CreatorSource; since: string | null }[]
  flags: readonly CreatorFlag[]
  /** The lowest priced deliverable, for the "from" line. costCents and sellCents are drawn by side. target: the band's margin, in percent. */
  from: { deliverable: DeliverableKey; costCents?: number | null; sellCents?: number | null; target?: number | null } | null
  owner: EntityRef | null
  /** Paused or off the lists: until when. */
  hold: { until: string | null } | null
}
type Taken = 'reliability' | 'source' | 'flags' | 'price' | 'owner' | 'href' | 'creator' | 'form'
/** CreatorCard with its slots filled for the team: the reliability dot, the source, the flags, the price line by role and the owner.
 *  It links to the creator's one address. Screens, domain and messaging draw creators with this one and never with the shared card. */
export type TeamCreatorCardProps = Omit<CreatorCardProps, Taken> & (
  | { form?: 'tile' | 'row'; creator: TeamCreator }
  | { form: 'mini'; creator: TeamCreatorBrief }
  | { form: 'unfurl'; creator: TeamCreatorBrief & Pick<CreatorFacts, 'posts'> })
export interface TeamCreatorCardSkeletonProps { form?: 'tile' | 'row' | 'mini' | 'unfurl'; count?: number }
