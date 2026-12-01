import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewPlayerProps, ReviewPlayerSkeletonProps } from './review-player.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewPlayer(_props: ReviewPlayerProps) {
  return <Stub name="ReviewPlayer" size="panel" parts={['frame', 'controls', 'scrub bar', 'pins', 'strip']} />
}
export function ReviewPlayerSkeleton(_props: ReviewPlayerSkeletonProps) {
  return <Stub name="ReviewPlayerSkeleton" size="panel" parts={['frame']} />
}
