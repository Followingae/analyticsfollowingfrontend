import type { Change } from '@/platform/data/confirm-spec'
import type { Channel } from '@/platform/icons/marks'
import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

export interface TimelineEntry {
  id: string
  at: string
  /** Where it happened. */
  source: Channel
  /** A person, a role, or null for the system. */
  actor: EntityRef | Owner | null
  /** One line. What a person typed is drawn as their text. */
  title: string
  typed?: boolean
  /** What followed from it, in words. */
  line?: string | null
  /** Moved the record forward: a filled dot. Routine entries are hollow. */
  significant?: boolean
  /** The thing it touched: a link with a peek. */
  ref?: EntityRef | null
  /** The record's state after it, drawn as a chip: the map's entity and the value. */
  state?: { map: string; value: string | null } | null
  changes?: readonly Change[]
}
/** What happened to a record, newest first, in UAE time. On a surface that is not the console it draws only what a client may read. No entries: not drawn. */
export interface TimelineProps {
  /** For a screen reader: "Activity of Summer Launch". */
  label: string
  entries: readonly TimelineEntry[]
  /** full: a record's tab. compact: the last five in a panel. */
  form?: 'full' | 'compact'
  /** Older entries that are not loaded: "Show 48 earlier". */
  earlier?: { count: number; loading: boolean; onLoad: () => void } | null
  /** compact: where "See all" goes. */
  href?: string
}
export interface TimelineSkeletonProps { entries?: number }
