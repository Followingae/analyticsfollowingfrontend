import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Money, MoneySkeleton } from './money'

export default defineStories({
  id: 'core/data/money', layer: 'core', covers: ['01:money-dirham', '02:money'],
  waived: {
    arabic: 'An amount is the sign and Western digits, always left to right.',
  },
  stories: {
    default: { roles: ['founder', 'talent', 'account', 'view_only'], render: () => <Money cents={2_400_000} kind="sell" size="l" /> },
    loading: { render: () => <MoneySkeleton size="l" /> },
    'long-name': { render: () => <Money cents={NINE_DIGITS * 100} kind="own" exact size="xl" /> },
    'no-data': { render: () => <Money cents={null} kind="own" /> },
    range: { render: () => <Money cents={300_000} to={500_000} kind="own" /> },
    'other-currency': { render: () => <Money cents={2_400_000} kind="own" currency="USD" /> },
  },
})
