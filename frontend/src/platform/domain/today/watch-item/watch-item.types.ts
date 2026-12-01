import type { Press } from '@/platform/data/act'
import type { EntityRef } from '@/platform/lib/entity'
import type { Owner } from '@/platform/state/define'

/** One thing that moves without the person and that they chose to follow. */
export interface Watched {
  id: string
  ref: EntityRef
  /** The state map's entity and the value, as the server sends them. */
  state: { map: string; value: string | null }
  /** Who has it now, by role. */
  owner: Owner | null
  /** Since when they have it. */
  since: string | null
  /** No change for longer than the state allows: the dot turns warn and the line goes to the top. */
  stuck: boolean
}
/** A quiet line of something that moves without the person: a dot in the state's tone, its name, who has it and for how long, and a small
 *  stage bar where its map has stages. No buttons, except a way to stop watching under the pointer or the focus, which goes at once and
 *  leaves a receipt with Undo. It holds no amount. */
export interface WatchItemProps {
  item: Watched
  /** compact: without the stage bar. */
  form?: 'line' | 'compact'
  /** Where it opens. null: it opens nothing. */
  href: string | null
  onUnwatch?: () => void
  press?: Press | null
}
export interface WatchItemSkeletonProps { count?: number }
