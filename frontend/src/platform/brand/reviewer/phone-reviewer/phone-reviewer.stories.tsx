import type { ReviewPiece } from '@/platform/brand/reviewer/review-context-panel'
import { defineStories } from '@/platform/kit/define'
import { none, reviewPiece } from '@/platform/kit/fixtures/brand'
import { ARABIC_NAME, failed, LONG_NAME, ready } from '@/platform/kit/fixtures/core'
import { PhoneReviewer, PhoneReviewerSkeleton } from './phone-reviewer'

const P = { at: { index: 4, total: 18 }, close: { label: 'Review', href: '/review' }, stage: <span>The piece</span>, panel: <span>The column</span>, bar: <span>The decision</span>, onNext: none, onPrevious: none }

export default defineStories({
  id: 'brand/reviewer/phone-reviewer', layer: 'brand', covers: ['07:phone-reviewer'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0))} /> },
    wide: { width: 'fill', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0))} form="wide" /> },
    composing: { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0))} composer={<span>What should change?</span>} onCloseComposer={none} /> },
    last: { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0))} at={{ index: 18, total: 18 }} onNext={null} /> },
    loading: { width: 'panel', render: () => <PhoneReviewerSkeleton /> },
    error: { width: 'panel', render: () => <PhoneReviewer {...P} read={failed<ReviewPiece>()} at={null} /> },
    'long-name': { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0, { creator: { id: 'creator_0', name: LONG_NAME, handle: null, image: null } }))} at={{ index: 240, total: 500 }} /> },
    arabic: { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(0, { creator: { id: 'creator_0', name: ARABIC_NAME, handle: 'sara.haddad', image: null } }))} /> },
    phone: { width: 'panel', render: () => <PhoneReviewer {...P} read={ready(reviewPiece(2))} at={{ index: 1, total: 18 }} onPrevious={null} /> },
  },
})
