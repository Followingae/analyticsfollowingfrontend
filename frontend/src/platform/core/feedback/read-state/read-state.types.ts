import type { ReactNode } from 'react'
import type { ApiError } from '@/platform/data/http'
import type { Read } from '@/platform/data/query'
import type { Meta } from '@/platform/data/wire.pure'

/** The one way to draw a read. In a fixed order it shows: the skeleton while it loads (after 150 ms, then for 300 at least), what `failed`
 *  answers where there is nothing to show, and the content otherwise. Old data stays while it is read again; after a refresh that failed it says
 *  "Showing 14:05. Try again" above the content. `failed` is required, so no block can be drawn without answering what happens when the read
 *  does not come back. */
export interface ReadStateProps<T> {
  read: Read<T>
  /** The skeleton, at final size. Left out: nothing is drawn while it loads. */
  loading?: ReactNode
  failed: (error: ApiError, retry: () => void) => ReactNode
  /** What counts as nothing, and what is drawn then. Left out: the content is asked to draw whatever came. */
  empty?: { when: (data: T) => boolean; draw: ReactNode }
  /** row: inside the body of a table. */
  form?: 'block' | 'row'
  /** at: when the data was read. stale: the last refresh failed. */
  children: (data: T, meta: Meta & { at: number; stale: boolean }) => ReactNode
}
