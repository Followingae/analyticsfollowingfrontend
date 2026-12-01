import { Stub } from '@/platform/core/feedback/stub'
import type { TodayLogBlockProps, TodayLogBlockSkeletonProps } from './today-log-block.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function TodayLogBlock(_props: TodayLogBlockProps) {
  return <Stub name="TodayLogBlock" size="panel" parts={['overdue', 'due today', 'new to me', 'rows', 'changed for you', 'see all']} />
}
export function TodayLogBlockSkeleton(_props: TodayLogBlockSkeletonProps) {
  return <Stub name="TodayLogBlockSkeleton" size="panel" parts={['counters', 'rows']} />
}
