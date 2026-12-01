import { Stub } from '@/platform/core/feedback/stub'
import type { InboxFiltersProps, InboxFiltersSkeletonProps } from './inbox-filters.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function InboxFilters(_props: InboxFiltersProps) {
  return <Stub name="InboxFilters" size="bar" parts={['segments', 'views', 'filters', 'tags']} />
}
export function InboxFiltersSkeleton(_props: InboxFiltersSkeletonProps) {
  return <Stub name="InboxFiltersSkeleton" size="bar" parts={['segments']} />
}
