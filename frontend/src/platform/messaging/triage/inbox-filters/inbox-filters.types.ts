import type { FilterDef, ListState } from '@/platform/core/lists/list-state'

/** One part of the inbox. late: live work waits in it. A part this person never uses is not in the list. */
export interface InboxSegment { id: string; label: string; count: number | null; late: boolean }
/** The head of the inbox list: All, Creators, Client email and Drafts with their counts, the views, and the field filters behind one button, with what
 *  is filtered as tags on a second line. Drafts are offered only while some wait. The parts are a group reached with the arrows and have no digits:
 *  1 to 6 are the views. Everything is in the address. On a phone the parts scroll. */
export interface InboxFiltersProps {
  state: ListState
  segments: readonly InboxSegment[]
  segment: string
  onSegment: (id: string) => void
  filters: readonly FilterDef[]
  /** The page's search. */
  search?: { label: string } | null
}
export interface InboxFiltersSkeletonProps { segments?: number }
