import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewTimelineProps, ReviewTimelineSkeletonProps } from './review-timeline.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewTimeline(_props: ReviewTimelineProps) {
  return <Stub name="ReviewTimeline" size="panel" parts={['events']} />
}
export function ReviewTimelineSkeleton(_props: ReviewTimelineSkeletonProps) {
  return <Stub name="ReviewTimelineSkeleton" size="panel" parts={['events']} />
}
