import { Stub } from '@/platform/core/feedback/stub'
import type { PhoneReviewerProps, PhoneReviewerSkeletonProps } from './phone-reviewer.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function PhoneReviewer(_props: PhoneReviewerProps) {
  return <Stub name="PhoneReviewer" size="page" parts={['bar', 'stage', 'who and what', 'column sheet', 'decision']} />
}
export function PhoneReviewerSkeleton(_props: PhoneReviewerSkeletonProps) {
  return <Stub name="PhoneReviewerSkeleton" size="page" parts={['bar', 'stage', 'who and what', 'decision']} />
}
