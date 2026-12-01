import type { ReviewGlance } from '@/platform/brand/queues/brand-home-review-block'
import { defineStories } from '@/platform/kit/define'
import { NOTHING_WAITS, reviewGlance } from '@/platform/kit/fixtures/brand'
import { failed, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { reviewItem, reviewWindow } from '@/platform/kit/fixtures/domain'
import { MerchantReviewTile, MerchantReviewTileSkeleton } from './merchant-review-tile'

const FIRST = '/merchant/review/item_0'

export default defineStories({
  id: 'brand/queues/merchant-review-tile', layer: 'brand', covers: ['07:merchant-review-tile'],
  surfaces: ['review'],
  do: ['Replaces ContentTile and the Watch action of components/merchant/tiles.tsx.'],
  waived: {
    arabic: 'It draws a count, posters and words of ours. No name and no sentence anybody wrote stands in it.',
  },
  stories: {
    default: { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance())} href={FIRST} /> },
    row: { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance({ strip: [], more: 3, toReview: 3 }))} form="row" href="/merchant/review?campaign=campaign_1" /> },
    one: { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance({ toReview: 1, strip: [reviewItem(0)], more: 0 }))} href={FIRST} /> },
    'due-today': { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance({ soonest: reviewWindow({ phase: 'today' }) }))} href={FIRST} /> },
    'nothing-waiting': { width: 'panel', render: () => <MerchantReviewTile read={ready(NOTHING_WAITS)} href={FIRST} /> },
    loading: { width: 'panel', render: () => <MerchantReviewTileSkeleton /> },
    error: { width: 'panel', render: () => <MerchantReviewTile read={failed<ReviewGlance>()} href={FIRST} /> },
    'long-name': { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance({ toReview: NINE_DIGITS }))} href={FIRST} /> },
    phone: { width: 'panel', render: () => <MerchantReviewTile read={ready(reviewGlance())} href={FIRST} /> },
  },
})
