import { defineStories } from '@/platform/kit/define'
import { NOTHING_WAITS, reviewGlance } from '@/platform/kit/fixtures/brand'
import { ARABIC_NAME, failed, LONG_NAME, many, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { reviewItem, reviewWindow } from '@/platform/kit/fixtures/domain'
import type { ReviewGlance } from './brand-home-review-block.types'
import { BrandHomeReviewBlock, BrandHomeReviewBlockSkeleton } from './brand-home-review-block'

const P = { itemHref: (id: string) => `/review/${id}`, allHref: '/review' }

export default defineStories({
  id: 'brand/queues/brand-home-review-block', layer: 'brand', covers: ['07:brand-home-review-block'],
  surfaces: ['review'],
  do: ['Replaces the Review content hero of components/brand/BrandHome.tsx. ContentAwaitingPanel goes with it.'],
  dont: ['Never drawn with nothing in it.'],
  stories: {
    default: { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance())} /> },
    one: { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance({ toReview: 1, strip: [reviewItem(0)], more: 0 }))} /> },
    'past-due': { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance({ soonest: reviewWindow({ phase: 'past', passed: 3, lateBy: 2 }) }))} /> },
    'no-window': { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance({ soonest: null }))} /> },
    'nothing-waiting': { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(NOTHING_WAITS)} /> },
    loading: { width: 'fill', render: () => <BrandHomeReviewBlockSkeleton posters={5} /> },
    error: { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={failed<ReviewGlance>()} /> },
    'long-name': { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance({ toReview: NINE_DIGITS, strip: many(5, (i) => reviewItem(i, { creator: { id: `creator_${i}`, name: LONG_NAME, handle: null, image: null } })) }))} /> },
    arabic: { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance({ strip: many(5, (i) => reviewItem(i, { creator: { id: `creator_${i}`, name: ARABIC_NAME, handle: null, image: null } })) }))} /> },
    phone: { width: 'fill', render: () => <BrandHomeReviewBlock {...P} read={ready(reviewGlance())} /> },
  },
})
