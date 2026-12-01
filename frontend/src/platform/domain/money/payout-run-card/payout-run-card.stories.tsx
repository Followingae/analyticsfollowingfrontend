import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { ARABIC_NAME, creatorRef, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { payoutRun } from '@/platform/kit/fixtures/domain'
import { PayoutRunCard, PayoutRunCardSkeleton } from './payout-run-card'

export default defineStories({
  id: 'domain/money/payout-run-card', layer: 'domain', covers: ['03:payout-run-card'],
  surfaces: ['review'],
  stories: {
    default: { width: 'panel', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun()} href="/work/finance/creator-payments?view=runs&id=run_0" onVerb={() => undefined} /> },
    blocked: { width: 'panel', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun({ blockedCount: 2, blockedLines: [{ id: 'l1', creator: creatorRef(0), why: 'No bank details.' }, { id: 'l2', creator: creatorRef(1), why: 'No self-billing agreement.' }] })} href={null} onVerb={() => undefined} /> },
    row: { width: 'fill', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun({ state: 'executed', executedAt: at(-1, '15:00'), fileAt: at(-1, '11:00') })} form="row" href={null} /> },
    loading: { width: 'panel', render: () => <PayoutRunCardSkeleton /> },
    'long-name': { width: 'panel', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun({ name: LONG_NAME, totalCents: NINE_DIGITS * 100, included: NINE_DIGITS, blockedCount: NINE_DIGITS, blockedLines: [{ id: 'l1', creator: { ...creatorRef(0), name: LONG_NAME }, why: LONG_NAME }] })} href={null} /> },
    arabic: { width: 'panel', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun({ blockedCount: 1, blockedLines: [{ id: 'l1', creator: { ...creatorRef(0), name: ARABIC_NAME }, why: 'No bank details.' }] })} href={null} /> },
    'no-data': { width: 'panel', roles: ['founder'], render: () => <PayoutRunCard run={payoutRun({ day: null, state: null, totalCents: null, included: null, blockedCount: null, createdBy: null })} form="compact" href={null} /> },
    'by-role': { width: 'panel', roles: ['founder', 'cofounder', 'ceo', 'talent', 'account'], render: () => <PayoutRunCard run={payoutRun()} href={null} /> },
  },
})
