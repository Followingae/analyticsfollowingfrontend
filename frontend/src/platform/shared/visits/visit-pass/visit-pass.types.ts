import type { Allowed } from '@/platform/access/viewer'
import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { CreatorIdentity } from '@/platform/shared/creators/identity'

/** One visit of a creator to a venue, as the team, the venue and the merchant may all read it. It holds no payment and no phone number. */
export interface Visit extends Allowed {
  id: string
  creator: Pick<CreatorIdentity, 'id' | 'name' | 'handle' | 'image'>
  /** The place's name and its area, in words. No map is drawn. */
  venue: string
  area: string | null
  /** A link that opens the reader's own map app at the place. null: no location on file. */
  mapHref: string | null
  campaign: EntityRef
  /** The booked time. null: not booked. */
  slot: string | null
  /** A value of the visit map. */
  state: string | null
  checkedInAt: string | null
  /** How near the venue the check-in was: close enough, or a photo is needed. metres: where the server says it. */
  near: { is: 'within' | 'photo_needed'; metres: number | null } | null
  /** How the visit was recorded: the creator said they are here, a photo was checked, a code was scanned, the venue said so. */
  recordedBy: 'here' | 'photo' | 'code' | 'venue' | null
}
/** The team's copy of what the creator's phone shows, so whoever is on duty can check one at a glance: the face, the handle, the venue and the
 *  campaign, the booked time and the state. On the visit day it says when they checked in and how near. It never imitates the live clock and the
 *  moving band of the creator's own pass, so a picture of this card can never pass as one. Marking a visit and releasing one are the server's
 *  verbs, drawn only where it grants them. */
export interface VisitPassProps {
  visit: Visit
  /** card: by itself. line: one line inside a booking. */
  form?: 'card' | 'line'
  /** Given: the verbs the server grants on this visit are offered. */
  onVerb?: (verb: 'recordVisit' | 'releaseVisit' | 'offerTime') => void
  press?: Press | null
}
export interface VisitPassSkeletonProps { form?: VisitPassProps['form'] }
