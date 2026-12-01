import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MoneyInput } from './money-input'

export default defineStories({
  id: 'core/forms/money-input', layer: 'core', covers: ['02:money-input'],
  waived: {
    loading: 'A control is drawn with the form it stands in. While the form is read its skeleton stands there.',
    arabic: 'It is the sign and Western digits. Its unit is ours.',
  },
  stories: {
    default: { width: 'panel', roles: ['founder', 'talent', 'account', 'view_only'], render: () => <MoneyInput label="Reel rate" side="cost" value={300_000} onChange={() => undefined} unit="per reel" /> },
    target: { width: 'panel', render: () => <MoneyInput label="Budget" side="own" value={2_000_000} onChange={() => undefined} exact floor={{ cents: 1_000_000, line: 'The least a campaign costs' }} target={{ cents: 2_500_000, line: 'Below what was planned' }} /> },
    'long-name': { width: 'panel', render: () => <MoneyInput label={LONG_NAME} side="own" value={NINE_DIGITS * 100} onChange={() => undefined} exact unit={LONG_NAME} /> },
    'no-data': { width: 'panel', render: () => <MoneyInput label="Budget" side="own" value={null} onChange={() => undefined} /> },
    'read-only': { width: 'panel', render: () => <MoneyInput label="Budget" side="own" value={2_000_000} readOnly form="inline" /> },
  },
})
