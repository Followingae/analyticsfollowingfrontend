import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { LINEUP } from '@/platform/kit/fixtures/domain'
import { ProposalLineupCard, ProposalLineupCardSkeleton } from './proposal-lineup-card'

export default defineStories({
  id: 'domain/sell/proposal-lineup-card', layer: 'domain', covers: ['03:proposal-lineup-card'],
  waived: {
    arabic: 'It draws faces, counts and totals. A creator\'s name is read in the tooltip of a face, which the core face draws.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'account', 'talent'], render: () => <ProposalLineupCard lineup={LINEUP} href="/work/proposals/proposal_0" /> },
    compact: { width: 'panel', roles: ['account'], render: () => <ProposalLineupCard lineup={LINEUP} form="compact" href={null} /> },
    blocked: { width: 'panel', roles: ['founder'], render: () => <ProposalLineupCard lineup={{ ...LINEUP, analysing: 2, unpriced: 1, paused: 1, choices: null }} href={null} /> },
    loading: { width: 'panel', render: () => <ProposalLineupCardSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <ProposalLineupCard lineup={{ ...LINEUP, proposal: { ...LINEUP.proposal, name: LONG_NAME }, creators: NINE_DIGITS, costCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100, deliverables: [{ key: 'reel', quantity: NINE_DIGITS }] }} href={null} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <ProposalLineupCard lineup={{ ...LINEUP, faces: [], creators: 0, bands: {}, deliverables: [], choices: null, costCents: null, sellCents: null, target: null }} href={null} /> },
    'by-role': { width: 'panel', roles: ['founder', 'cofounder', 'account', 'sales', 'talent'], render: () => <ProposalLineupCard lineup={LINEUP} form="unfurl" href={null} /> },
  },
})
