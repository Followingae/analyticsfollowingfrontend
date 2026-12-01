import { Stub } from '@/platform/core/feedback/stub'
import type { LogTabProps, LogTabSkeletonProps } from './log-tab.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogTab(_props: LogTabProps) {
  return <Stub name="LogTab" size="page" parts={['open', 'waiting', 'done', 'log something', 'agreed', 'entries', 'by day', 'email']} />
}
export function LogTabSkeleton(_props: LogTabSkeletonProps) {
  return <Stub name="LogTabSkeleton" size="page" parts={['figures', 'rows']} />
}
