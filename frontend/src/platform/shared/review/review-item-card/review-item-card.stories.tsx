import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { reviewItem } from '@/platform/kit/fixtures/domain'
import { ReviewItemCard, ReviewItemCardSkeleton } from './review-item-card'

export default defineStories({
  id: 'shared/review/review-item-card', layer: 'shared', covers: ['07:review-item-card'],
  surfaces: ['review'],
  stories: {
    default: { render: () => <ReviewItemCard item={reviewItem(0)} href="/review/item_0" first /> },
    row: { width: 'fill', render: () => <ReviewItemCard item={reviewItem(1, { state: 'changes_requested', note: 'Start with the product, then the view.' })} form="row" href="/work/content/chase?id=item_1" side="team" trailing={<span>Reminded Tue 10:12</span>} /> },
    mini: { render: () => <ReviewItemCard item={reviewItem(2)} form="mini" href="/review/item_2" /> },
    approved: { render: () => <ReviewItemCard item={reviewItem(3, { state: 'approved', decidedAt: at(-1, '14:05'), fresh: false })} form="large" href="/review/item_3" /> },
    selected: { render: () => <ReviewItemCard item={reviewItem(4)} href="/review/item_4" selected onSelect={() => undefined} /> },
    loading: { render: () => <ReviewItemCardSkeleton form="card" count={1} /> },
    'long-name': { render: () => <ReviewItemCard item={reviewItem(0, { creator: { id: 'creator_0', name: LONG_NAME, handle: 'sara.haddad', image: null }, deliverable: LONG_NAME, count: NINE_DIGITS, note: LONG_NAME })} href="/review/item_0" /> },
    arabic: { render: () => <ReviewItemCard item={reviewItem(0, { creator: { id: 'creator_0', name: ARABIC_NAME, handle: 'sara.haddad', image: null }, note: ARABIC_LINE, state: 'changes_requested' })} href="/review/item_0" /> },
    'no-data': { render: () => <ReviewItemCard item={reviewItem(0, { poster: null, state: null, window: null, count: null, creator: { id: 'creator_0', name: null, handle: null, image: null } })} href={null} /> },
    phone: { width: 'panel', render: () => <ReviewItemCard item={reviewItem(1)} form="large" href="/review/item_1" /> },
  },
})
