import type { Allowed } from '@/platform/access/viewer'
import type { Act } from '@/platform/data/act'
import type { ReadDef } from '@/platform/data/query'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'
import type { Teammate } from '@/platform/messaging/logging/owner-picker'

/** One line of the shared list. used_30d and open_entries: how many entries carry it. */
export interface LabelRow extends LogLabel, Allowed {
  /** What it means, in the words everybody reads. */
  meaning: string
  position: number
  used_30d: number | null
  open_entries: number | null
  retired_at: string | null
  retired_by: Teammate | null
  /** The label it was merged into, by name. */
  merged_into: string | null
  version: string
}
/** The shared list: the live ones in their order, then the retired. open: how many live ones there are, limit: how many there may be. */
export interface LabelList { rows: readonly LabelRow[]; open: number; limit: number }
/** What a change of the list says. Left out: it stays as it is. */
export type LabelChange =
  | { do: 'new'; name: string; meaning: string; urgent: boolean }
  | { do: 'edit'; id: string; expected_version: string; meaning?: string; urgent?: boolean }
  | { do: 'order'; ids: readonly string[] }
/** The team's shared labels: their order, what each means, which of them interrupts quiet hours, how often each was used, and the retired ones
 *  behind a disclosure. The order is dragged, moved with keys or chosen in a menu, and it is the picker's. Retiring one that is in use and
 *  merging one into another are asked with the server's own sentence and its card. Whoever may not change the list reads it with its meanings,
 *  so the shared words are learned. Saved by itself: no bar at its foot. */
export interface LabelManagerProps {
  labels: ReadDef<LabelList>
  save: Act<LabelChange, unknown, 'saveLabel'>
  /** Left out: not offered. Each asks with the server's card. */
  retire?: Act<{ id: string; expected_version: string }, unknown, 'retireLabel'>
  bringBack?: Act<{ id: string; expected_version: string }, unknown, 'bringBackLabel'>
  merge?: Act<{ id: string; into: string; expected_version: string }, unknown, 'mergeLabels'>
}
export interface LabelManagerSkeletonProps { rows?: number }
