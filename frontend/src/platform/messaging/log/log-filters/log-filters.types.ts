import type { FilterDef, ListState, Preset } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import type { EntityRef } from '@/platform/lib/entity'
import type { EntryLink } from '@/platform/messaging/logging/entry-chip'
import type { LogLabel } from '@/platform/messaging/logging/label-chip'

/** How many entries each view of the Log holds for this person. null: it is not theirs to see. */
export interface LogViews {
  my: number
  by_me: number
  overdue: number
  waiting: number
  open: number | null
  done_week: number
  new: number
  /** The next thing of theirs that is due: the end of the calm line. */
  next: EntryLink | null
  labels: readonly { label: LogLabel; open: number }[]
  clients: readonly { client: EntityRef; open: number; late: number }[]
}
/** A chip of a client's log: one campaign, or General. */
export interface CampaignChip { ref: EntityRef | null; open: number | null; live: boolean }
/** The head of a list of entries: the shared views with their counts, the search that also reads typed filters, the presets, the field filters and
 *  how it is grouped. Everything goes into the address at once. The views, the presets and the filters are the caller's, as data: on a phone the
 *  views are a select. When the open view is a queue, the read succeeded and nothing is filtered, it says the one calm line, with what is due next. */
export interface LogFiltersProps {
  state: ListState
  /** Read for the counts and for what is due next. A failed read draws no count and never the calm line. */
  views: Read<LogViews>
  filters: readonly FilterDef[]
  presets?: readonly Preset[]
  /** record: on a client's or a campaign's record, where it is fixed. */
  form?: 'page' | 'record'
  /** record, on a client: All, General and each live campaign. */
  chips?: readonly CampaignChip[]
  onChip?: (campaign: string | null) => void
  /** The rows that stand under it. null: not read yet, or the read failed: the calm line is then never drawn. */
  rows: number | null
  /** The calm line of a queue, and when it was last read. */
  clear?: { line: string; checkedAt: string | null } | null
}
export interface LogFiltersSkeletonProps { form?: LogFiltersProps['form'] }
