import { Stub } from '@/platform/core/feedback/stub'
import type { Column } from '@/platform/core/lists/data-table'
import type { LogColumnsOptions, LogEntry, LogEntryRowProps, LogEntryRowSkeletonProps, LogGroupHeadProps } from './log-entry-row.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function LogEntryRow(_props: LogEntryRowProps) {
  return <Stub name="LogEntryRow" size="row-2" parts={['kind', 'title', 'client', 'campaign', 'labels', 'owner', 'due', 'comments', 'state']} />
}
export function LogEntryRowSkeleton(_props: LogEntryRowSkeletonProps) {
  return <Stub name="LogEntryRowSkeleton" size="row-2" parts={['kind', 'title']} />
}
export function LogGroupHead(_props: LogGroupHeadProps) {
  return <Stub name="LogGroupHead" size="row" parts={['mark', 'word', 'count']} />
}
/** The same facts as columns: what is copied and read out. Not built yet: none. */
export function columns(_o: LogColumnsOptions = {}): readonly Column<LogEntry>[] {
  return []
}
