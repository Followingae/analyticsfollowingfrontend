import type { ReactNode } from 'react'
import type { Offer } from '@/platform/access/viewer'
import type { Read } from '@/platform/data/query'
import type { CreatorFacts } from '@/platform/shared/creators/creator-card'
import type { CreatorSlots } from '@/platform/shared/creators/identity'
import type { VerbId } from '@/platform/state/verb'

export interface CreatorPeekData extends CreatorFacts {
  averageViews: number | null
}
/** A creator at a glance: the six latest posts flush to the top, the face, the name and the handle, three figures, then the sections a team part
 *  hands in. A section without data is not drawn, so a creator who was never booked has no bookings. Data null: no access, and nothing is drawn.
 *  card: beside what was hovered. sheet: from the foot of a phone. inline: at full width in the side pane of the inbox, the posts six across. */
export interface CreatorPeekProps extends Pick<CreatorSlots, 'reliability' | 'flags' | 'rates' | 'bookings' | 'owner'> {
  read: Read<CreatorPeekData | null>
  form?: 'card' | 'sheet' | 'inline'
  /** One line under the name: paused or off the lists, until when, and the way to lift it. */
  notice?: ReactNode
  /** Two to four, from offers(): Open, Add to list, Add to proposal, Message. One that cannot be pressed now says why. */
  actions?: readonly Offer[]
  onAct?: (verb: VerbId) => void
  /** Given: a post opens large. */
  onOpenPost?: (id: string) => void
}
export interface CreatorPeekSkeletonProps { form?: CreatorPeekProps['form'] }
