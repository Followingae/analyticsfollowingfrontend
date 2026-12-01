import type { ApiError } from '@/platform/data/http'

/** The foot of a long list: "Showing 300 of 2,431" and a button, while the next page also loads by itself before the end is reached.
 *  No page numbers: for someone who counts a roster, pages hide the thing they count. */
export interface LoadMoreProps {
  shown: number
  /** null: the server did not count. */
  total: number | null
  noun: { one: string; many: string }
  /** more: there is a next page. loading: it is on its way. failed: it did not come, and the rows that are loaded stay. all: there is no more. */
  state: 'more' | 'loading' | 'failed' | 'all'
  /** failed: what it failed with. */
  error?: ApiError | null
  onMore: () => void
  /** How many a press loads: "Load 100 more". */
  step?: number
}
