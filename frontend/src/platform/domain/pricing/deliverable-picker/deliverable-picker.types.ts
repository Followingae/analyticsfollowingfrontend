import type { DeliverableKey, Platform } from '@/platform/bridge/deliverables'
import type { CreatorPackage } from '@/platform/domain/pricing/package-card'

/** One chosen line: a deliverable key or a package's id, and how many. */
export interface PickedLine { key: string; quantity: number }
/** One deliverable that can be chosen from this creator, with its prices by side. */
export interface DeliverableOption {
  key: DeliverableKey
  platform: Platform
  costCents?: number | null
  sellCents?: number | null
  /** It has a price that can be sold. One that has not may be chosen while drafting and blocks sending. */
  priced: boolean
}
/** What is booked from a creator: the deliverables of the platforms they are on as toggle chips, each with a stepper for how many once it is
 *  on, then their packages, and a total by role. A platform that is not on file is not drawn. A chosen package is one line and its contents
 *  cannot be changed. The eight deliverables are today's list, read through the bridge. */
export interface DeliverablePickerProps {
  /** Its accessible name: "Deliverables of Sara Haddad". */
  label: string
  options: readonly DeliverableOption[]
  packages: readonly CreatorPackage[]
  value: readonly PickedLine[]
  /** Left out: read only, as on a proposal that was sent. */
  onChange?: (next: readonly PickedLine[]) => void
  /** null: the creator does not take goods in place of a fee, and no chip is drawn. */
  barter?: boolean | null
  onBarter?: (on: boolean) => void
  /** full: in a sheet or a dialog, with prices and the total. inline: chips alone, on a line of a proposal. text: the chosen lines in words. */
  form?: 'full' | 'inline' | 'text'
  /** Why a deliverable without a price cannot be chosen here. null: it may be, while drafting. */
  unpriced?: string | null
}
