import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { PercentInput } from './percent-input'

export default defineStories({
  id: 'core/forms/percent-input', layer: 'core', covers: ['02:percent-input'],
  waived: {
    loading: 'A control is drawn with the form it stands in. While the form is read its skeleton stands there.',
    arabic: 'It is Western digits and a sign.',
  },
  stories: {
    default: { render: () => <PercentInput label="Engagement at least" value={4.5} onChange={() => undefined} min={0} max={100} decimals={1} /> },
    'two-decimals': { render: () => <PercentInput label="Share" value={28.57} onChange={() => undefined} decimals={2} /> },
    'long-name': { width: 'panel', render: () => <PercentInput label={LONG_NAME} value={99.99} onChange={() => undefined} decimals={2} /> },
    'no-data': { render: () => <PercentInput label="Engagement at least" value={null} onChange={() => undefined} /> },
    blocked: { render: () => <PercentInput label="Share" value={0} blocked="Set by the plan" form="inline" /> },
  },
})
