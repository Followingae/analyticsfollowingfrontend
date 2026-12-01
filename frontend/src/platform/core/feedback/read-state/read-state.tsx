'use client'
import type { ReadStateProps } from './read-state.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
/** Not built yet: no waits and no stale line. It draws the skeleton, what failed answers, or the content. */
export function ReadState<T>({ read, loading, failed, empty, children }: ReadStateProps<T>) {
  if (read.status === 'loading') return <>{loading ?? null}</>
  if (read.status === 'failed') return <>{failed(read.error, read.retry)}</>
  if (empty?.when(read.data)) return <>{empty.draw}</>
  return <>{children(read.data, { ...read.meta, at: read.at, stale: read.stale })}</>
}
