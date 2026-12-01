import { Stub } from '@/platform/core/feedback/stub'
import type { RateGuideProps, RateGuideSkeletonProps } from './rate-guide.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function RateGuide(_props: RateGuideProps) {
  return <Stub name="RateGuide" size="block" parts={['heading', 'strip', 'median', 'examples']} />
}
export function RateGuideSkeleton(_props: RateGuideSkeletonProps) {
  return <Stub name="RateGuideSkeleton" size="block" parts={['strip']} />
}
