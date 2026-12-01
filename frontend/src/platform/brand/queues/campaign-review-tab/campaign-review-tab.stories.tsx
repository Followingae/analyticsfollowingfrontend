import type { ReactNode } from 'react'
import { useListState } from '@/platform/core/lists/list-state'
import type { Read } from '@/platform/data/query'
import { defineStories } from '@/platform/kit/define'
import { APPROVE_MANY, BULK_ANSWERS, campaignReview, EXPECTED, NO_COUNTS, none, queuePiece, queuePieces } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, failed, loading, LONG_NAME, many, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { Index } from '@/platform/templates/index-list'
import type { CampaignReviewData } from './campaign-review-tab.types'
import { CampaignReviewTab, campaignFilters, campaignViews } from './campaign-review-tab'

const FILTERS = campaignFilters(null), VIEWS = campaignViews(null)
function Tab({ read }: { read: Read<CampaignReviewData> }): ReactNode {
    const state = useListState('review.campaign', { views: VIEWS, filters: FILTERS })
    return (
      <CampaignReviewTab state={state} read={read} cover={<p>Summer Launch</p>} itemHref={(id) => `/review/${id}`} onStart={none} onOpen={none} approveMany={APPROVE_MANY}>
        {(index) => <Index {...index} />}
      </CampaignReviewTab>
    )
  }

export default defineStories({
  id: 'brand/queues/campaign-review-tab', layer: 'brand', covers: ['07:campaign-review-tab'],
  surfaces: ['review'],
  do: ['Replaces app/campaigns/[id]/content with ContentWall, and the review paths of the App Campaign and the UGC pages.'],
  stories: {
    default: { width: 'fill', answers: BULK_ANSWERS, render: () => <Tab read={ready(campaignReview())} /> },
    'by-deliverable': { width: 'fill', render: () => <Tab read={ready(campaignReview({ groups: [{ id: 'reel', creator: null, label: 'Reels', pieces: queuePieces(4) }] }))} /> },
    'app-campaign': { width: 'fill', render: () => <Tab read={ready(campaignReview({ kind: 'app' }))} /> },
    files: { width: 'fill', render: () => <Tab read={ready(campaignReview({ kind: 'ugc', groups: [{ id: 'set', creator: null, label: 'Videos', pieces: many(3, (i) => queuePiece(i, { shape: 'ugc_files', count: 3 })) }] }))} /> },
    'several-campaigns': { width: 'fill', render: () => <Tab read={ready(campaignReview({ subs: [{ value: 'sub_1', label: 'Summer Launch, food', count: 4 }, { value: 'sub_2', label: 'Summer Launch, family', count: 2 }] }))} /> },
    'changed-since-approval': { width: 'fill', render: () => <Tab read={ready(campaignReview({ groups: [{ id: 'creator_0', creator: null, label: 'Reels', pieces: [queuePiece(0, { state: 'posted', mode: 'flag', changed: 'since_approval', postHref: 'https://example.com/p/1' }), queuePiece(1, { changed: 'file_removed' })] }] }))} /> },
    'nothing-sent': { width: 'fill', render: () => <Tab read={ready(campaignReview({ counts: NO_COUNTS, groups: [], expected: EXPECTED, first: null }))} /> },
    'nothing-at-all': { width: 'fill', render: () => <Tab read={ready(campaignReview({ counts: NO_COUNTS, groups: [], first: null }))} /> },
    loading: { width: 'fill', render: () => <Tab read={loading<CampaignReviewData>()} /> },
    error: { width: 'fill', render: () => <Tab read={failed<CampaignReviewData>()} /> },
    'not-there': { width: 'fill', render: () => <Tab read={failed<CampaignReviewData>(404)} /> },
    'long-name': { width: 'fill', render: () => <Tab read={ready(campaignReview({ name: LONG_NAME, counts: { to_review: NINE_DIGITS, changes: NINE_DIGITS, approved: NINE_DIGITS, live: NINE_DIGITS } }))} /> },
    arabic: { width: 'fill', render: () => <Tab read={ready(campaignReview({ name: ARABIC_NAME, groups: [{ id: 'creator_0', creator: { id: 'creator_0', name: ARABIC_NAME, handle: null, image: null }, label: null, pieces: [queuePiece(0, { note: ARABIC_LINE })] }] }))} /> },
    phone: { width: 'fill', render: () => <Tab read={ready(campaignReview())} /> },
  },
})
