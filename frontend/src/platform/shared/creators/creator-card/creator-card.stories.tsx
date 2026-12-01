import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { creator } from '@/platform/kit/fixtures/domain'
import { CreatorCard, CreatorCardSkeleton } from './creator-card'

export default defineStories({
  id: 'shared/creators/creator-card', layer: 'shared', covers: ['03:creator-card'],
  density: true,
  surfaces: ['review'],
  do: ['Draw a creator on a client\'s page with this one, its slots empty.'],
  dont: ['Never import it in screens, domain or messaging: they take TeamCreatorCard, which fills the slots.'],
  stories: {
    default: { render: () => <CreatorCard creator={creator(0)} href="/work/creators/creator_0" selected={false} onSelect={() => undefined} first /> },
    row: { width: 'fill', render: () => <CreatorCard creator={creator(1)} form="row" href="/work/creators/creator_1" /> },
    mini: { width: 'panel', render: () => <CreatorCard creator={creator(2)} form="mini" href="/work/creators/creator_2" actions={<span>Remove</span>} /> },
    unfurl: { width: 'panel', render: () => <CreatorCard creator={creator(3)} form="unfurl" href="/work/creators/creator_3" peek={false} /> },
    analysing: { render: () => <CreatorCard creator={creator(4, { followers: null, engagement: null, analysing: { state: 'processing', step: 'reading', progress: 40 } })} href="/work/creators/creator_4" /> },
    taken: { render: () => <CreatorCard creator={creator(0, { stage: 'paused' })} href="/work/creators/creator_0" selected onSelect={() => undefined} taken="On this proposal" blocked="Paused creators cannot be added" /> },
    loading: { render: () => <CreatorCardSkeleton form="tile" count={1} /> },
    'long-name': { render: () => <CreatorCard creator={creator(0, { name: LONG_NAME, followers: NINE_DIGITS, categories: [LONG_NAME] })} href="/work/creators/creator_0" /> },
    arabic: { render: () => <CreatorCard creator={creator(0, { name: ARABIC_NAME })} href="/work/creators/creator_0" /> },
    'no-data': { render: () => <CreatorCard creator={creator(0, { name: null, image: null, followers: null, engagement: null, band: null, country: null, categories: [], inferred: [], stage: null, posts: [] })} href={null} /> },
    phone: { width: 'panel', render: () => <CreatorCard creator={creator(1)} form="row" href="/work/creators/creator_1" selected={false} onSelect={() => undefined} /> },
  },
})
