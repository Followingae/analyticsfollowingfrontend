import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { teamBrief, teamCreator } from '@/platform/kit/fixtures/domain'
import { TeamCreatorCard, TeamCreatorCardSkeleton } from './team-creator-card'

export default defineStories({
  id: 'domain/creators/team-creator-card', layer: 'domain', covers: [],
  density: true,
  surfaces: ['review'],
  do: ['Replaces components/creators/CreatorCard, the roster tiles and the proposal plan tile, for the team.'],
  stories: {
    default: { render: () => <TeamCreatorCard creator={teamCreator(0)} selected={false} onSelect={() => undefined} first /> },
    row: { width: 'fill', render: () => <TeamCreatorCard creator={teamCreator(1)} form="row" /> },
    mini: { width: 'panel', render: () => <TeamCreatorCard creator={teamBrief(2)} form="mini" actions={<span>Remove</span>} /> },
    'no-price': { render: () => <TeamCreatorCard creator={teamCreator(3, { stage: 'to_price', from: null })} selected={false} onSelect={() => undefined} blocked="Needs a sell price first" /> },
    loading: { render: () => <TeamCreatorCardSkeleton form="tile" /> },
    'long-name': { render: () => <TeamCreatorCard creator={teamCreator(0, { name: LONG_NAME, followers: NINE_DIGITS, from: { deliverable: 'reel', costCents: NINE_DIGITS, sellCents: NINE_DIGITS, target: 35 } })} /> },
    arabic: { render: () => <TeamCreatorCard creator={teamCreator(0, { name: ARABIC_NAME })} /> },
    'no-data': { render: () => <TeamCreatorCard creator={teamCreator(0, { name: null, image: null, followers: null, engagement: null, band: null, country: null, categories: [], inferred: [], stage: null, posts: [], reliability: null, sources: [], flags: [], from: null, owner: null })} /> },
    'by-role': { roles: ['founder', 'talent', 'account'], render: () => <TeamCreatorCard creator={teamCreator(1)} /> },
  },
})
