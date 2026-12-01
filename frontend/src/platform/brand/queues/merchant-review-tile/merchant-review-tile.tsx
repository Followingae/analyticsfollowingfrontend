import { Stub } from '@/platform/core/feedback/stub'
import type { MerchantReviewTileProps, MerchantReviewTileSkeletonProps } from './merchant-review-tile.types'

/* Not built yet: a box with its name, where it will stand, at its height, with its parts. Its wave replaces this file. */
export function MerchantReviewTile(_props: MerchantReviewTileProps) {
  return <Stub name="MerchantReviewTile" size="tile" parts={['posters', 'count', 'due', 'review']} />
}
export function MerchantReviewTileSkeleton(_props: MerchantReviewTileSkeletonProps) {
  return <Stub name="MerchantReviewTileSkeleton" size="tile" parts={['posters', 'count']} />
}
