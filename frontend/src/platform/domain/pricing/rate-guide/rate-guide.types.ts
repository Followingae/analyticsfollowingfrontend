import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** One rate that was agreed, from our own records. */
export interface RateExample { creator: TeamCreatorBrief; cents: number; campaign: EntityRef | null; booking: EntityRef | null; day: string | null }
/** The agreed rates of one side for one deliverable, band and category. */
export interface RateStrip { points: readonly number[]; median: number | null; creators: number; nearest: readonly RateExample[] }
export interface RateGuideData {
  deliverable: DeliverableKey
  band: SizeBandKey | null
  category: string | null
  /** A side the server did not send is not drawn. */
  cost?: RateStrip | null
  sell?: RateStrip | null
}
/** What we have agreed with creators like this one, from our own records only: a strip of dots on a scale of amounts, the median, this
 *  creator's value as a marker, and the three nearest examples. Talent read the cost side, leadership both. With fewer than three agreed rates
 *  nothing is drawn: two prices are not a guide. */
export interface RateGuideProps {
  read: Read<RateGuideData | null>
  /** This creator's asked or typed amount of each side, placed on the strip. */
  marker?: { costCents?: number | null; sellCents?: number | null } | null
  /** panel: beside the editor. popover: from a quote's cell. */
  form?: 'panel' | 'popover'
  /** Given: an example opens its booking. */
  onOpen?: (booking: EntityRef) => void
}
export interface RateGuideSkeletonProps { form?: RateGuideProps['form'] }
