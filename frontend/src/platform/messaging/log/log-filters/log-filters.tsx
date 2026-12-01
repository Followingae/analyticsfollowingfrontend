import { Stub } from '@/platform/core/feedback/stub'
import type { LogFiltersProps, LogFiltersSkeletonProps } from './log-filters.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogFilters(_props: LogFiltersProps) {
  return <Stub name="LogFilters" size="bar" parts={['views', 'search', 'presets', 'filters', 'group']} />
}
export function LogFiltersSkeleton(_props: LogFiltersSkeletonProps) {
  return <Stub name="LogFiltersSkeleton" size="bar" parts={['views']} />
}
