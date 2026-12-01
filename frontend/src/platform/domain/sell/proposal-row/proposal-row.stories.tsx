import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, ref } from '@/platform/kit/fixtures/core'
import { proposalSummary } from '@/platform/kit/fixtures/domain'
import { ProposalRow, ProposalRowSkeleton } from './proposal-row'

export default defineStories({
  id: 'domain/sell/proposal-row', layer: 'domain', covers: ['03:proposal-row'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'account', 'talent'], render: () => <ProposalRow row={proposalSummary(0)} href="/work/proposals/proposal_0" menu={<span>Menu</span>} /> },
    child: { width: 'fill', roles: ['account'], render: () => <ProposalRow row={proposalSummary(1, { parent: ref('proposal', 'Brand Co agreement'), state: 'more_requested', more: 4 })} href="/work/proposals/proposal_1" /> },
    card: { width: 'panel', roles: ['account'], render: () => <ProposalRow row={proposalSummary(2)} form="card" href="/work/proposals/proposal_2" /> },
    loading: { width: 'fill', render: () => <ProposalRowSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <ProposalRow row={proposalSummary(0, { name: LONG_NAME, client: { ...BRAND_CO, name: LONG_NAME }, label: { text: LONG_NAME, hue: 3 }, creators: NINE_DIGITS, picked: NINE_DIGITS, sellCents: NINE_DIGITS * 100, costCents: NINE_DIGITS * 100 })} href="/work/proposals/proposal_0" /> },
    arabic: { width: 'fill', roles: ['account'], render: () => <ProposalRow row={proposalSummary(0, { name: ARABIC_NAME, label: { text: ARABIC_NAME, hue: 5 } })} href="/work/proposals/proposal_0" /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <ProposalRow row={proposalSummary(0, { label: null, state: null, since: null, creators: null, picked: null, declined: null, faces: [], costCents: null, sellCents: null, sentAt: null, openedAt: null, owner: null })} href="/work/proposals/proposal_0" /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'account', 'sales', 'talent'], render: () => <ProposalRow row={proposalSummary(0)} form="compact" href="/work/proposals/proposal_0" /> },
  },
})
