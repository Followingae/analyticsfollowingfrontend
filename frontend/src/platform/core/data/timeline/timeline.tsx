import { Stub } from '@/platform/core/feedback/stub'
import type { TimelineProps, TimelineSkeletonProps } from './timeline.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function Timeline(_props: TimelineProps) {
  return <Stub name="Timeline" size="panel" parts={['dot', 'source', 'time', 'actor', 'title']} />
}
export function TimelineSkeleton(_props: TimelineSkeletonProps) {
  return <Stub name="TimelineSkeleton" size="panel" parts={['entries']} />
}
