import { Stub } from '@/platform/core/feedback/stub'
import type { LogSearchHitProps, LogSearchProps, LogSearchRowProps, LogSearchRowSkeletonProps, ReadSearch } from './log-search.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogSearch(_props: LogSearchProps) {
  return <Stub name="LogSearch" size="field" parts={['search', 'understood']} />
}
export function LogSearchRow(_props: LogSearchRowProps) {
  return <Stub name="LogSearchRow" size="row-2" parts={['kind', 'title', 'client', 'owner', 'state']} />
}
export function LogSearchHit(_props: LogSearchHitProps) {
  return <Stub name="LogSearchHit" size="text" parts={['where', 'words']} />
}
export function LogSearchRowSkeleton(_props: LogSearchRowSkeletonProps) {
  return <Stub name="LogSearchRowSkeleton" size="row-2" parts={['kind', 'title']} />
}
/* Not built yet: it reads every text as words. */
export const readSearch: ReadSearch = (typed) => ({ set: {}, text: typed, number: null })
