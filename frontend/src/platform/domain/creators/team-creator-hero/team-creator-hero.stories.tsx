import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { teamHero } from '@/platform/kit/fixtures/domain'
import { TeamCreatorHero, TeamCreatorHeroSkeleton } from './team-creator-hero'

export default defineStories({
  id: 'domain/creators/team-creator-hero', layer: 'domain', covers: [],
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(0))} compact={false} chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} verbs={['addToList', 'setSell', 'messageCreator']} onVerb={() => undefined} /> },
    compact: { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(0))} compact chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} verbs={[]} onVerb={() => undefined} /> },
    paused: { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(1, { stage: 'paused', hold: { until: at(60, '00:00') }, holdWhy: 'A late cancellation.', flags: ['on_app', 'paused'] }))} compact={false} chip={<span>Paused</span>} next={null} more={null} verbs={['liftPause']} onVerb={() => undefined} /> },
    loading: { width: 'fill', render: () => <TeamCreatorHeroSkeleton band /> },
    'long-name': { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(0, { name: LONG_NAME, followers: NINE_DIGITS, holdWhy: LONG_NAME }))} compact={false} chip={null} next={null} more={null} verbs={[]} onVerb={() => undefined} /> },
    arabic: { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(0, { name: ARABIC_NAME }))} compact={false} chip={null} next={null} more={null} verbs={[]} onVerb={() => undefined} /> },
    'no-data': { width: 'fill', render: () => <TeamCreatorHero read={ready(teamHero(0, { handle: null, image: null, followers: null, engagement: null, averageViews: null, postsPerWeek: null, posts: [], accounts: [], country: null, countryFrom: null, reliability: null, sources: [], flags: [], owner: null }))} compact={false} chip={null} next={null} more={null} verbs={['addHandle']} onVerb={() => undefined} /> },
    'by-role': { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <TeamCreatorHero read={ready(teamHero(0))} compact={false} chip={<span>Ready</span>} next={<span>Book</span>} more={<span>More</span>} verbs={['addToList', 'setSell', 'getCost', 'messageCreator']} onVerb={() => undefined} /> },
  },
})
