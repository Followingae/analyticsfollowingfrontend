import type { ReactNode } from 'react'
import { useListState } from '@/platform/core/lists/list-state'
import type { List, Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { APPROVE_MANY, BULK_ANSWERS, none, NOTHING_WAITS, queuePiece, queuePieces, reviewSummary } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, failed, listFailed, listLoading, listOf, loading, LONG_NAME, many, NINE_DIGITS, ready, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { Index } from '@/platform/templates/index-list'
import type { QueuePiece, ReviewSummary } from './brand-review-queue.types'
import { BrandReviewQueue, queueFilters, queueViews } from './brand-review-queue'

const FILTERS = queueFilters(null), VIEWS = queueViews()
function Queue({ list, summary = ready(reviewSummary()) }: { list: List<QueuePiece>; summary?: Read<ReviewSummary> }): ReactNode {
    const state = useListState('review.queue', { views: VIEWS, filters: FILTERS })
    return (
      <BrandReviewQueue state={state} summary={summary} list={list} itemHref={(id) => `/review/${id}`} onStart={none} onOpen={none} approveMany={APPROVE_MANY}>
        {(index) => <Index {...index} />}
      </BrandReviewQueue>
    )
  }

export default defineStories({
  id: 'brand/queues/brand-review-queue', layer: 'brand', covers: ['07:brand-review-queue'],
  surfaces: ['review'],
  do: ['Count every kind of campaign in one number.'],
  dont: ['Nothing can be chosen in Changes asked and Approved.'],
  stories: {
    default: { width: 'fill', answers: BULK_ANSWERS, render: () => <Queue list={listOf(queuePieces(8), 18)} /> },
    'caught-up': { width: 'fill', render: () => <Queue list={listOf<QueuePiece>([])} summary={ready(reviewSummary({ ...NOTHING_WAITS }))} /> },
    one: { width: 'fill', render: () => <Queue list={listOf(queuePieces(1))} /> },
    many: { width: 'fill', render: () => <Queue list={listOf(queuePieces(100), 214)} /> },
    'with-the-manager': { width: 'fill', render: () => <Queue list={listOf([queuePiece(0, { state: 'talk_to_us', mode: 'read' }), queuePiece(1)])} /> },
    'figures-failed': { width: 'fill', render: () => <Queue list={listOf(queuePieces(4))} summary={failed<ReviewSummary>()} /> },
    loading: { width: 'fill', render: () => <Queue list={listLoading<QueuePiece>()} summary={loading<ReviewSummary>()} /> },
    error: { width: 'fill', render: () => <Queue list={listFailed<QueuePiece>()} /> },
    offline: { width: 'fill', render: () => <Queue list={listFailed<QueuePiece>(0)} /> },
    'long-name': { width: 'fill', render: () => <Queue list={listOf(many(4, (i) => queuePiece(i, { campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, creator: { id: `creator_${i}`, name: LONG_NAME, handle: null, image: null } })))} summary={ready(reviewSummary({ toReview: NINE_DIGITS }))} /> },
    arabic: { width: 'fill', render: () => <Queue list={listOf(many(4, (i) => queuePiece(i, { note: ARABIC_LINE, creator: { id: `creator_${i}`, name: ARABIC_NAME, handle: null, image: null } })))} /> },
    phone: { width: 'fill', render: () => <Queue list={listOf(queuePieces(8), 18)} /> },
  },
})
