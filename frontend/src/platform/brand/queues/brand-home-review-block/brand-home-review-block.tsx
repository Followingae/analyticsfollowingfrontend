import { Stub } from '@/platform/core/feedback/stub'
import type { BrandHomeReviewBlockProps, BrandHomeReviewBlockSkeletonProps } from './brand-home-review-block.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function BrandHomeReviewBlock(_props: BrandHomeReviewBlockProps) {
  return <Stub name="BrandHomeReviewBlock" size="panel" parts={['count', 'due', 'posters', 'start reviewing', 'see all']} />
}
export function BrandHomeReviewBlockSkeleton(_props: BrandHomeReviewBlockSkeletonProps) {
  return <Stub name="BrandHomeReviewBlockSkeleton" size="panel" parts={['count', 'posters']} />
}
