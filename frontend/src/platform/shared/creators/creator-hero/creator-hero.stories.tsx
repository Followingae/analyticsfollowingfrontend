import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, loading, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { creatorHero } from '@/platform/kit/fixtures/domain'
import type { CreatorHeroData } from './creator-hero.types'
import { CreatorHero, CreatorHeroSkeleton } from './creator-hero'

export default defineStories({
  id: 'shared/creators/creator-hero', layer: 'shared', covers: ['03:creator-hero'],
  surfaces: ['review'],
  dont: ['Never import it in screens, domain or messaging: they take TeamCreatorHero, which fills the slots.'],
  stories: {
    default: { width: 'fill', render: () => <CreatorHero read={ready(creatorHero(0))} compact={false} chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} /> },
    compact: { width: 'fill', render: () => <CreatorHero read={ready(creatorHero(0))} compact chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} /> },
    loading: { width: 'fill', render: () => <CreatorHeroSkeleton band /> },
    seeded: { width: 'fill', render: () => <CreatorHero read={loading<CreatorHeroData>({ name: 'Sara Haddad', handle: 'sara.haddad' })} compact={false} chip={null} next={null} more={null} /> },
    'long-name': { width: 'fill', render: () => <CreatorHero read={ready(creatorHero(0, { name: LONG_NAME, followers: NINE_DIGITS, averageViews: NINE_DIGITS }))} compact={false} chip={null} next={null} more={null} /> },
    arabic: { width: 'fill', render: () => <CreatorHero read={ready(creatorHero(0, { name: ARABIC_NAME }))} compact={false} chip={null} next={null} more={null} /> },
    'no-data': { width: 'fill', render: () => <CreatorHero read={ready(creatorHero(0, { handle: null, image: null, followers: null, engagement: null, averageViews: null, postsPerWeek: null, posts: [], accounts: [], country: null, countryFrom: null }))} compact={false} chip={null} next={null} more={null} /> },
    phone: { width: 'panel', render: () => <CreatorHero read={ready(creatorHero(1))} compact={false} chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} /> },
  },
})
