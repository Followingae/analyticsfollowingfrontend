import type { Allowed } from '@/platform/access/viewer'
import type { DeliverableKey, Platform } from '@/platform/bridge/deliverables'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { Agreed } from '@/platform/domain/pricing/money-by-role'
import type { CreatorPackage } from '@/platform/domain/pricing/package-card'
import type { Owner } from '@/platform/state/define'

/** One deliverable of a creator's prices, read only. Each amount is drawn by side. */
export interface RateLine {
  deliverable: DeliverableKey
  platform: Platform
  asked: (Agreed & { cents: number | null }) | null
  /** What was last agreed for it, and on which booking. */
  lastAgreed?: { cents: number | null; booking: EntityRef } | null
  costCents?: number | null
  sellCents?: number | null
  /** The band's target margin, in percent. */
  target?: number | null
}
export interface RateSheet extends Allowed {
  tier: 'standard' | 'premium' | 'exclusive' | null
  updated: { at: string; by: Owner } | null
  lines: readonly RateLine[]
  packages: readonly CreatorPackage[]
  /** Whether they take goods in place of a fee, and our own note on it. */
  barter: { open: boolean; note: string | null } | null
}
/** A creator's prices at a glance: a table without edges, a row per deliverable, the columns of the viewer's side, then the packages in words
 *  and whether they are open to barter. A column out of scope is not drawn. A deliverable without a price is a Dash. No prices at all: nothing
 *  is drawn, and the creator shows as to be priced elsewhere. */
export interface RateCardProps {
  read: Read<RateSheet | null>
  /** summary: three lines, in a peek. single: one deliverable, in a picker. */
  form?: 'full' | 'summary' | 'single'
  /** single: which one. */
  deliverable?: DeliverableKey
  /** Given: Edit is offered to whoever may set prices, and switches to the editor. */
  onEdit?: () => void
}
export interface RateCardSkeletonProps { form?: RateCardProps['form'] }
