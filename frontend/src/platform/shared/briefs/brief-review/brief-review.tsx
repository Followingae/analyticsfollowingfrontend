import { Stub } from '@/platform/core/feedback/stub'
import type { BriefReviewProps, BriefReviewSkeletonProps } from './brief-review.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BriefReview(_props: BriefReviewProps) {
  return <Stub name="BriefReview" size="page" parts={['name', 'missing', 'summary', 'sections', 'files', 'send']} />
}
export function BriefReviewSkeleton(_props: BriefReviewSkeletonProps) {
  return <Stub name="BriefReviewSkeleton" size="page" parts={['name', 'sections']} />
}
