import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS, SUMMER_LAUNCH } from '@/platform/kit/fixtures/core'
import { payable, teamBrief } from '@/platform/kit/fixtures/domain'
import { CreatorPaymentGroup, CreatorPaymentRow, CreatorPaymentRowSkeleton } from './creator-payment-row'

export default defineStories({
  id: 'domain/money/creator-payment-row', layer: 'domain', covers: ['03:creator-payment-row'],
  density: true,
  surfaces: ['review'],
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent'], render: () => <CreatorPaymentRow row={payable(0)} href="/work/campaigns/c1/money?id=payable_0" onVerb={() => undefined} menu={<span>Menu</span>} /> },
    blocked: { width: 'fill', roles: ['founder'], render: () => <CreatorPaymentRow row={payable(1, { state: 'blocked', blockedWhy: 'No bank details.' })} form="run" href={null} /> },
    group: { width: 'fill', roles: ['founder'], render: () => <CreatorPaymentGroup creator={teamBrief(0)} owedCents={450_000} count={3} /> },
    loading: { width: 'fill', render: () => <CreatorPaymentRowSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <CreatorPaymentRow row={payable(0, { creator: teamBrief(0, { name: LONG_NAME }), campaign: { ...SUMMER_LAUNCH, name: LONG_NAME }, agreedCents: NINE_DIGITS * 100, paidCents: NINE_DIGITS * 50, onFileCents: NINE_DIGITS * 120, blockedWhy: LONG_NAME })} href={null} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <CreatorPaymentRow row={payable(0, { creator: teamBrief(0, { name: ARABIC_NAME }) })} href={null} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <CreatorPaymentRow row={payable(0, { booking: null, deliverables: [], agreedCents: null, paidCents: null, onFileCents: null, due: null, state: null, instalment: null, run: null })} href={null} /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'talent', 'account'], render: () => <CreatorPaymentRow row={payable(0)} href={null} onVerb={() => undefined} /> },
  },
})
