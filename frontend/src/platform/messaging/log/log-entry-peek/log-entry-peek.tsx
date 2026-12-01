import { Stub } from '@/platform/core/feedback/stub'
import type { LogEntryGlanceProps, LogEntryPeekProps, LogEntryPeekSkeletonProps } from './log-entry-peek.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogEntryPeek(_props: LogEntryPeekProps) {
  return <Stub name="LogEntryPeek" size="panel" parts={['kind', 'number', 'title', 'client', 'campaign', 'owner', 'due', 'status', 'labels', 'records', 'said on', 'logged by', 'original', 'thread', 'history']} />
}
export function LogEntryPeekSkeleton(_props: LogEntryPeekSkeletonProps) {
  return <Stub name="LogEntryPeekSkeleton" size="panel" parts={['header', 'facts']} />
}
export function LogEntryGlance(_props: LogEntryGlanceProps) {
  return <Stub name="LogEntryGlance" size="text" parts={['first words']} />
}
