import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { QUOTE_CELL } from '@/platform/kit/fixtures/domain'
import { QuoteCell } from './quote-cell'

export default defineStories({
  id: 'domain/pricing/quote-cell', layer: 'domain', covers: ['03:quote-cell'],
  waived: {
    loading: 'A cell is drawn from a row of the sheet that was read. While that is read the table draws its skeleton.',
  },
  stories: {
    default: { roles: ['founder', 'talent'], render: () => <QuoteCell quote={QUOTE_CELL} onSave={async () => 'done'} /> },
    flagged: { roles: ['talent'], render: () => <QuoteCell quote={{ ...QUOTE_CELL, flags: ['over_band', 'above_last'] }} onSave={async () => 'done'} /> },
    empty: { roles: ['talent'], render: () => <QuoteCell quote={null} onSave={async () => 'done'} /> },
    'long-name': { roles: ['founder'], render: () => <QuoteCell quote={{ ...QUOTE_CELL, agreedCents: NINE_DIGITS * 100, sellCents: NINE_DIGITS * 100, note: LONG_NAME }} /> },
    arabic: { roles: ['talent'], render: () => <QuoteCell quote={{ ...QUOTE_CELL, note: ARABIC_LINE }} onSave={async () => 'done'} /> },
    'no-data': { roles: ['talent'], render: () => <QuoteCell quote={{ asked: null, agreedCents: null, bundle: [], usageMonths: null, note: null, flags: [] }} /> },
    'by-role': { roles: ['founder', 'talent', 'account', 'view_only'], render: () => <QuoteCell quote={QUOTE_CELL} /> },
  },
})
