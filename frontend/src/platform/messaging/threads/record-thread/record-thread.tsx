import { Stub } from '@/platform/core/feedback/stub'
import type { RecordThreadProps, RecordThreadSkeletonProps } from './record-thread.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function RecordThread(_props: RecordThreadProps) {
  return <Stub name="RecordThread" size="panel" parts={['title', 'people', 'earlier note', 'logged about this', 'lines', 'field']} />
}
export function RecordThreadSkeleton(_props: RecordThreadSkeletonProps) {
  return <Stub name="RecordThreadSkeleton" size="panel" parts={['3 groups', 'field']} />
}
