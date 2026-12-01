import type { DeliverableKey } from '@/platform/bridge/deliverables'
import type { Press } from '@/platform/data/act'

/** Several deliverables sold as one line under one name. */
export interface CreatorPackage {
  id: string
  name: string
  /** A deliverable key and how many of it. */
  includes: readonly { key: DeliverableKey; quantity: number }[]
  /** Fils. Each is drawn by side. */
  costCents?: number | null
  sellCents?: number | null
  /** For the team only. */
  note?: string | null
  /** How much less it is than its parts bought one by one, in percent. Read by whoever sees sell. */
  saves?: number | null
}
/** A package: its name, what is in it as glyphs with counts, and its price by role. display: read only. choosable: a press chooses it and it
 *  takes the selection ring. editable: its fields in place, inside the price editor. Removing one goes at once and leaves a receipt with Undo. */
export interface PackageCardProps {
  pack: CreatorPackage
  form?: 'display' | 'choosable' | 'editable'
  chosen?: boolean
  onChoose?: (on: boolean) => void
  /** editable: what was changed, and nothing else. */
  onChange?: (changed: Partial<Omit<CreatorPackage, 'id'>>) => void
  onRemove?: () => void
  press?: Press | null
}
