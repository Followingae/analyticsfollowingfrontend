import { Stub } from '@/platform/core/feedback/stub'
import type { LogEntryPageProps, LogEntryPageSkeletonProps } from './log-entry-page.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogEntryPage(_props: LogEntryPageProps) {
  return <Stub name="LogEntryPage" size="page" parts={['facts', 'original', 'thread', 'history']} />
}
export function LogEntryPageSkeleton(_props: LogEntryPageSkeletonProps) {
  return <Stub name="LogEntryPageSkeleton" size="page" parts={['facts']} />
}
