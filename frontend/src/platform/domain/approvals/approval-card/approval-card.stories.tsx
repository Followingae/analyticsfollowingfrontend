import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, creatorRef, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { approval } from '@/platform/kit/fixtures/domain'
import { ApprovalCard, ApprovalCardSkeleton } from './approval-card'

export default defineStories({
  id: 'domain/approvals/approval-card', layer: 'domain', covers: ['03:approval-card'],
  do: ['A group of one kind and its batch action are the Decide template\'s, from a group\'s label and batch.', 'Replaces the approval rows of the old approvals page and the held actions list.'],
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <ApprovalCard approval={approval(0)} href="/work/creators/creator_0?tab=rates" evidence={<span>Evidence</span>} onVerb={() => undefined} /> },
    routine: { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(1, { kind: 'held_action', amount: null, flags: [] })} href={null} onVerb={() => undefined} /> },
    'amount-25000': { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(2, { kind: 'invoice', amount: { cents: 2_500_000, side: 'sell' } })} href={null} onVerb={() => undefined} /> },
    'amount-under-25000': { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(3, { kind: 'invoice', amount: { cents: 2_499_999, side: 'sell' } })} href={null} onVerb={() => undefined} /> },
    compact: { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0)} form="compact" href={null} onVerb={() => undefined} /> },
    stale: { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0, { changedSince: 3 })} href={null} focused onVerb={() => undefined} /> },
    waiting: { width: 'panel', roles: ['talent'], render: () => <ApprovalCard approval={approval(0, { can: {}, mine: false })} href={null} onVerb={() => undefined} /> },
    loading: { width: 'panel', render: () => <ApprovalCardSkeleton count={2} /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0, { title: ['Price ', { ...creatorRef(0), name: LONG_NAME }, `: ${LONG_NAME}`], amount: { cents: NINE_DIGITS * 100, side: 'sell' }, flags: [{ id: 'f1', tone: 'warn', text: LONG_NAME }] })} href={null} onVerb={() => undefined} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0, { title: ['Price ', { ...creatorRef(0), name: ARABIC_NAME }] })} href={null} onVerb={() => undefined} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0, { kind: 'a_kind_nobody_knows', subject: null, askedBy: null, from: null, expiresAt: null, state: null, flags: [], amount: null })} href={null} onVerb={() => undefined} /> },
    'by-role': { width: 'panel', roles: ['founder', 'cofounder', 'talent', 'account', 'sales'], render: () => <ApprovalCard approval={approval(2, { kind: 'proposal_send', amount: { cents: 4_800_000, side: 'sell' } })} href={null} evidence={<span>Evidence</span>} onVerb={() => undefined} /> },
    phone: { width: 'panel', roles: ['founder'], render: () => <ApprovalCard approval={approval(0)} form="phone" href={null} onVerb={() => undefined} /> },
  },
})
