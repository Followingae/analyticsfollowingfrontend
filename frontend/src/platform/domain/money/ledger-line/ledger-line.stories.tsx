import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, BRAND_CO, LONG_NAME, NINE_DIGITS, ref } from '@/platform/kit/fixtures/core'
import { ledgerEntry } from '@/platform/kit/fixtures/domain'
import { LedgerLine, LedgerLineSkeleton } from './ledger-line'

export default defineStories({
  id: 'domain/money/ledger-line', layer: 'domain', covers: ['03:ledger-line'],
  stories: {
    default: { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(0)} /> },
    out: { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(1, { direction: 'out', source: 'payout_run', state: 'pending' })} form="compact" /> },
    reversed: { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(2, { state: 'reversed', reversal: ref('invoice', 'INV-0002') })} /> },
    loading: { width: 'fill', render: () => <LedgerLineSkeleton count={3} /> },
    'long-name': { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(0, { parts: [LONG_NAME, ', ', { ...BRAND_CO, name: LONG_NAME }], cents: NINE_DIGITS * 100, balanceCents: NINE_DIGITS * 1000 })} /> },
    arabic: { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(0, { parts: ['INV-0001, ', { ...BRAND_CO, name: ARABIC_NAME }] })} /> },
    'no-data': { width: 'fill', roles: ['founder'], render: () => <LedgerLine row={ledgerEntry(0, { cents: null, balanceCents: null, reversal: null, href: null })} form="statement" /> },
    'by-role': { width: 'fill', roles: ['founder', 'cofounder', 'ceo', 'talent', 'account'], render: () => <LedgerLine row={ledgerEntry(0)} /> },
  },
})
