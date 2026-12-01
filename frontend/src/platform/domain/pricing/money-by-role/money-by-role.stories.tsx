import { defineStories } from '@/platform/kit/define'
import { at } from '@/platform/kit/fixtures/clock'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MoneyByRole } from './money-by-role'

export default defineStories({
  id: 'domain/pricing/money-by-role', layer: 'domain', covers: ['03:money-by-role'],
  do: ['Replaces the local money helpers of the creator database, the roster, the proposal plan, payables and payouts.'],
  dont: ['Never write an amount into a sentence as text: it would be read by somebody who may not see its side.'],
  waived: {
    loading: 'An amount is drawn from a record that was read. While that is read the row draws its skeleton, and while the viewer is not known nothing is drawn.',
    arabic: 'It draws digits, a sign and a label of ours, which always run left to right.',
  },
  stories: {
    default: { roles: ['founder', 'talent', 'account'], render: () => <MoneyByRole cost={200_000} sell={280_000} form="pair" /> },
    'by-role': { roles: ['founder', 'cofounder', 'ceo', 'talent', 'account', 'sales', 'view_only'], render: () => <MoneyByRole cost={200_000} sell={280_000} form="full" target={35} label="Reel" /> },
    total: { roles: ['founder', 'talent', 'account'], render: () => <MoneyByRole sell={2_400_000} form="total" side="sell" label="Sell total" /> },
    converted: { roles: ['founder', 'talent'], render: () => <MoneyByRole cost={200_000} side="cost" agreed={{ amount: 200_000, currency: 'QAR', rate: 1.01, rateAt: at(-3, '10:00') }} /> },
    'long-name': { roles: ['founder'], render: () => <MoneyByRole cost={NINE_DIGITS * 100} sell={NINE_DIGITS * 100} form="full" target={35} label={LONG_NAME} exact /> },
    'no-data': { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <MoneyByRole cost={null} sell={null} form="pair" what="Not priced" /> },
  },
})
