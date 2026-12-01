import { defineStories } from '@/platform/kit/define'
import { BARE, DECIDED, HISTORY, LONG_TEXT, none, reviewPiece } from '@/platform/kit/fixtures/brand'
import { ARABIC_LINE, ARABIC_NAME, failed, loading, LONG_NAME, ready, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { DEEMED, reviewItem } from '@/platform/kit/fixtures/domain'
import type { ReviewPiece } from './review-context-panel.types'
import { ReviewContextPanel, ReviewContextPanelSkeleton } from './review-context-panel'

const P = { history: HISTORY, campaignHref: '/campaigns/campaign_1/review', onTick: none, onAdd: none }

export default defineStories({
  id: 'brand/reviewer/review-context-panel', layer: 'brand', covers: ['07:review-context-panel'],
  surfaces: ['review'],
  do: ['Draw a block only when it has something to say.'],
  dont: ['No price, no payment and no peek of a creator here.'],
  stories: {
    default: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0))} onCompare={none} talk={<span>Talk to us</span>} /> },
    decided: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(1, DECIDED))} /> },
    'deemed-warning': { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0, { deemed: DEEMED }))} /> },
    drawer: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0))} form="drawer" /> },
    'nothing-beside': { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0, BARE))} /> },
    files: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0, { shape: 'ugc_files', deliverable: 'Video 1 of 1', caption: null, checks: [], downloads: true, opens: ['frameio'] }))} onDownload={none} onOpenSet={none} /> },
    loading: { width: 'panel', render: () => <ReviewContextPanelSkeleton /> },
    'known-already': { width: 'panel', render: () => <ReviewContextPanel {...P} read={loading<ReviewPiece>(reviewItem(0))} /> },
    error: { width: 'panel', render: () => <ReviewContextPanel {...P} read={failed<ReviewPiece>()} /> },
    'long-name': { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0, { creator: { id: 'creator_0', name: LONG_NAME, handle: 'sara.haddad.of.the.summer.launch', image: null }, caption: LONG_TEXT, campaign: { ...SUMMER_LAUNCH, name: LONG_NAME } }))} /> },
    arabic: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0, { creator: { id: 'creator_0', name: ARABIC_NAME, handle: 'sara.haddad', image: null }, caption: ARABIC_LINE, note: ARABIC_LINE }))} /> },
    phone: { width: 'panel', render: () => <ReviewContextPanel {...P} read={ready(reviewPiece(0))} form="sheet" /> },
  },
})
