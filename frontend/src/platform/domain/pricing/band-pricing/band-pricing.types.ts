import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { Outcome, Press } from '@/platform/data/act'
import type { TeamCreatorBrief } from '@/platform/domain/creators/team-creator-card'
import type { SizeBandKey } from '@/platform/shared/creators/size-band'

/** One creator among those that are priced together. */
export interface BandCreator {
  creator: TeamCreatorBrief
  band: SizeBandKey | null
  /** Fils per deliverable key. A side the server did not send is left out. */
  costs?: Readonly<Partial<Record<DeliverableKey, number | null>>>
  sells?: Readonly<Partial<Record<DeliverableKey, number | null>>>
}
/** One rule for one band and one deliverable: an amount for everybody, or a margin on each creator's own cost, in percent. */
export interface BandRule { band: SizeBandKey; deliverable: DeliverableKey; by: 'amount' | 'margin'; value: number }
/** What the server answered to an apply that did not go through for everybody. */
export interface BandOutcome { priced: number; skipped: number; forApproval: number; failed: readonly { id: string; name: string | null; why: string }[] }
/** Pricing several creators at once, in a dialog that is open while it is mounted: the creators by band, one rule per deliverable for each
 *  band, and a preview of every creator with the price it gives and the rows that break a rule. Talent set costs, leadership set sells, and
 *  nobody else opens it. Under cost is skipped, under target goes for approval. Its foot says the outcome in one line before it is applied.
 *  The arithmetic is lib/margin.pure's. */
export interface BandPricingProps {
  creators: readonly BandCreator[]
  /** The target margin of each band, in percent, from the server. */
  targets: Readonly<Partial<Record<SizeBandKey, number>>>
  /** sell: sells by amount or by margin. cost: costs, without a margin. */
  mode: 'sell' | 'cost'
  /** The deliverables that get a rule. */
  deliverables: readonly DeliverableKey[]
  /** without: creators taken out of the preview. */
  onApply: (rules: readonly BandRule[], without: readonly string[]) => Promise<Outcome>
  /** After an apply: what happened, with the rows that failed. null: not applied yet. */
  outcome: BandOutcome | null
  /** How many of how many, while it applies. */
  progress?: { done: number; of: number } | null
  press?: Press | null
  onClose: () => void
}
