import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS, ready } from '@/platform/kit/fixtures/core'
import { PEEK_OFFERS, teamPeek } from '@/platform/kit/fixtures/domain'
import type { TeamCreatorPeekData } from './team-creator-peek.types'
import { TeamCreatorPeek, TeamCreatorPeekSkeleton } from './team-creator-peek'

export default defineStories({
  id: 'domain/creators/team-creator-peek', layer: 'domain', covers: [],
  surfaces: ['review'],
  stories: {
    default: { render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(0))} actions={PEEK_OFFERS} onAct={() => undefined} /> },
    inline: { width: 'fill', render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(1))} form="inline" /> },
    loading: { render: () => <TeamCreatorPeekSkeleton /> },
    'long-name': { render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(0, { name: LONG_NAME, followers: NINE_DIGITS, rates: [{ deliverable: 'reel', costCents: NINE_DIGITS, sellCents: NINE_DIGITS }] }))} /> },
    arabic: { render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(0, { name: ARABIC_NAME }))} /> },
    'no-data': { render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(0, { posts: [], followers: null, engagement: null, averageViews: null, rates: [], bookings: [], owner: null, reliability: null, phone: null }))} /> },
    'by-role': { roles: ['founder', 'talent', 'account'], render: () => <TeamCreatorPeek read={ready<TeamCreatorPeekData | null>(teamPeek(2))} actions={PEEK_OFFERS} onAct={() => undefined} /> },
  },
})
