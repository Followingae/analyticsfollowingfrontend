import type { RowBase } from '@/platform/core/lists/data-table'
import type { EntityRef } from '@/platform/lib/entity'
import type { ShareLink, ShareLinkCardProps } from '@/platform/domain/sell/share-link-card'

/** One casting: creators asked through chat to come to an event. */
export interface Casting extends RowBase {
  name: string
  client: EntityRef
  eventAt: string | null
  venue: string | null
  /** A value of the casting map. */
  state: string | null
  /** How many people the launch would reach. */
  audience: number | null
  reached: number | null
  replied: number | null
  committed: number | null
  standby: number | null
  /** What it has cost so far, by what it was spent on. Drawn only for a viewer who sees that side. */
  spent?: { messagesCents: number | null; aiCents: number | null; cashCents: number | null } | null
  /** The live page's link. */
  link: ShareLink | null
  /** What stops it: the day's sending cap was reached, or the venue has no location yet. */
  stopped: 'cap' | 'no_location' | null
}
/** A casting: the client, the name, when and where, a funnel of four columns from reached to standby, the state, what it has cost by role, and
 *  the link to its live page. As a launch request it leads with the audience and the cost. What stops it stands as a line. */
export interface CastingCardProps {
  casting: Casting
  /** launch: inside an approval. */
  form?: 'card' | 'row' | 'launch'
  href: string | null
  onOpen?: () => void
  focused?: boolean
  /** The verbs of its live page's link. */
  onLink?: ShareLinkCardProps['onVerb']
}
export interface CastingCardSkeletonProps { form?: CastingCardProps['form']; count?: number }
