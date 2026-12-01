import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, failed, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { creatorPeek, PEEK_OFFERS } from '@/platform/kit/fixtures/domain'
import type { CreatorPeekData } from './creator-peek.types'
import { CreatorPeek, CreatorPeekSkeleton } from './creator-peek'

export default defineStories({
  id: 'shared/creators/creator-peek', layer: 'shared', covers: ['03:creator-peek'],
  surfaces: ['review'],
  dont: ['Never import it in screens, domain or messaging: they take TeamCreatorPeek, which fills the slots.'],
  stories: {
    default: { render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(0))} actions={PEEK_OFFERS} onAct={() => undefined} /> },
    inline: { width: 'fill', render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(1))} form="inline" rates={<span>Rates</span>} bookings={<span>Last bookings</span>} owner={<span>Owner</span>} /> },
    loading: { render: () => <CreatorPeekSkeleton /> },
    failed: { render: () => <CreatorPeek read={failed<CreatorPeekData | null>()} /> },
    'long-name': { render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(0, { name: LONG_NAME, followers: NINE_DIGITS, averageViews: NINE_DIGITS }))} /> },
    arabic: { render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(0, { name: ARABIC_NAME }))} /> },
    'no-data': { render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(0, { followers: null, engagement: null, averageViews: null, posts: [], band: null, country: null }))} /> },
    'no-access': { render: () => <CreatorPeek read={ready<CreatorPeekData | null>(null)} /> },
    phone: { width: 'panel', render: () => <CreatorPeek read={ready<CreatorPeekData | null>(creatorPeek(2))} form="sheet" actions={PEEK_OFFERS} onAct={() => undefined} /> },
  },
})
