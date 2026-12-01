import type { ReactNode } from 'react'
import type { Allowed } from '@/platform/access/viewer'
import type { DeliverableKey, Platform } from '@/platform/bridge/deliverables'
import type { Outcome, Press } from '@/platform/data/act'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { Agreed } from '@/platform/domain/pricing/money-by-role'
import type { CreatorPackage } from '@/platform/domain/pricing/package-card'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'
import type { Owner } from '@/platform/state/define'

/** The prices of one deliverable. An amount the server did not send is left out, its field is not mounted, and it is never sent back. */
export interface PriceLine {
  deliverable: DeliverableKey
  platform: Platform
  /** What the creator asked, as they said it. */
  asked: (Agreed & { cents: number | null }) | null
  costCents?: number | null
  sellCents?: number | null
  /** What the server would charge at the creator's margin: ghost text in an empty sell field. Never saved unless accepted. */
  suggested?: number | null
  /** Who last changed each value, by role. */
  changedBy?: Readonly<Partial<Record<'cost' | 'sell', { by: Owner; at: string }>>>
}
export interface PriceSheet extends Allowed {
  creator: EntityRef
  band: SizeBandKey | null
  /** The band's target margin, in percent. */
  target?: number | null
  /** The share of the price we keep, in percent, as the server holds it. null: not set. Left out: not this viewer's to read. */
  margin?: number | null
  lines: readonly PriceLine[]
  packages: readonly CreatorPackage[]
  /** What was read, sent back with a save so that somebody else's change is not written over. */
  version: string
}
/** Only what a person touched: a field nobody touched is never in it. Opening a creator changes nothing. */
export interface PriceChanges {
  version: string
  lines: readonly { deliverable: DeliverableKey; askedAmount?: number | null; askedCurrency?: string; costCents?: number | null; sellCents?: number | null }[]
  margin?: number | null
  packages?: readonly (Partial<CreatorPackage> & { id: string | null; removed?: true })[]
}
/** Where prices are set: a quiet table, a row per deliverable under its platform, with what was asked, the cost, the sell, the margin bar and a
 *  mark. Talent read and set what was asked and the cost. Account managers and sales read the sell. Leadership read and set everything and the
 *  margin. A sell under its cost is refused. A sell under the target is a request to leadership for anybody else. Changes gather in a bar and
 *  are saved together, and a person who may only prepare reads "Send for approval". The arithmetic is lib/margin.pure's. */
export interface PriceEditorProps {
  read: Read<PriceSheet>
  /** full: the Rates tab. focused: one creator being priced, the row in hand enlarged. compact: read only, inside an approval, with the
   *  proposed values marked. bulk: one row inside band pricing. */
  form?: 'full' | 'focused' | 'compact' | 'bulk'
  /** compact: the values that are asked for, marked against what stands. */
  proposed?: readonly PriceLine[]
  /** The deliverable whose row has the focus. */
  focus?: DeliverableKey | null
  /** The focus moved to another row: the rate guide follows. */
  onFocus?: (deliverable: DeliverableKey | null) => void
  /** Left out: read only. Answers what the press answered: the baseline moves only after done, submitted and held. */
  onSave?: (changed: PriceChanges) => Promise<Outcome>
  press?: Press | null
  /** Beside the table where there is room: the rate guide of the row in hand. */
  guide?: ReactNode
  /** The history of one deliverable, opened from its row. */
  history?: (deliverable: DeliverableKey) => ReactNode
}
export interface PriceEditorSkeletonProps { form?: PriceEditorProps['form']; rows?: number }
