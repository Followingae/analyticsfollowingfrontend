import { Stub } from '@/platform/core/feedback/stub'
import type { ReviewShapeProps, ReviewShapeSkeletonProps } from './review-shape.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function ReviewShape(_props: ReviewShapeProps) {
  return <Stub name="ReviewShape" size="panel" parts={['shape chip', 'media', 'facts', 'files']} />
}
export function ReviewShapeSkeleton(_props: ReviewShapeSkeletonProps) {
  return <Stub name="ReviewShapeSkeleton" size="panel" parts={['shape chip', 'frame']} />
}
