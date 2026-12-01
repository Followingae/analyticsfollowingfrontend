import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'

/** What stands at the head of a campaign. */
export interface CampaignHead extends Allowed {
  campaign: EntityRef
  client: EntityRef
  proposal: EntityRef | null
  /** UAE days. */
  starts: string | null
  ends: string | null
  /** The account manager first, then talent. */
  owners: readonly EntityRef[]
  booked: number | null
  contentIn: number | null
  contentOf: number | null
  posted: number | null
  /** Drawn only above zero. */
  late: number | null
  /** Where each count leads: the tab that shows them. */
  hrefs: Readonly<Partial<Record<'booked' | 'content' | 'posted' | 'late', string>>>
  /** An App Campaign: its merchant, what kind it is, and its seats. */
  app: { merchant: EntityRef; type: 'in_person' | 'voucher' | 'product' | 'delivery_code'; seats: number | null; filled: number | null } | null
  /** It is closed: the counts stand quiet and no action is left. */
  closed: boolean
}
/** The head of a campaign: the client's tile, the name as the page's one h1, the client, the proposal and the dates, the owners, and a strip
 *  of counts that each lead into their tab. It is the `hero` of the campaign's Record, which hands it the chip and the actions it made.
 *  It stays where it is while a tab loads. A head that failed says so in one line and the tabs still stand, because a tab may well work. */
export interface CampaignHeaderProps {
  read: Read<CampaignHead>
  /** The bar it folds to after scrolling. */
  compact: boolean
  /** From the Record template. */
  chip: ReactNode
  next: ReactNode
  more: ReactNode
}
export interface CampaignHeaderSkeletonProps { app?: boolean }
