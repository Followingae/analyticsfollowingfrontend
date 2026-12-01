import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Slider } from './slider'

export default defineStories({
  id: 'core/forms/slider', layer: 'core', covers: ['02:slider'],
  waived: {
    loading: 'Its scale is fixed and comes with the page.',
    arabic: 'It is numbers and a label of ours.',
    'no-data': 'A slider always stands at a value. A filter that is not set stands at its ends.',
  },
  stories: {
    default: { width: 'panel', render: () => <Slider label="Engagement at least" min={0} max={20} step={0.5} value={4} onChange={() => undefined} format="engagement" /> },
    range: { width: 'panel', render: () => <Slider range label="Followers" min={10_000} max={1_000_000} scale="log" value={[25_000, 400_000]} onChange={() => undefined} format="count" ticks={[10_000, 100_000, 1_000_000]} inputs /> },
    money: { width: 'panel', roles: ['founder', 'talent', 'account'], render: () => <Slider range label="Reel rate" min={0} max={2_000_000} value={[300_000, 900_000]} onChange={() => undefined} format={{ money: 'cost' }} /> },
    'long-name': { width: 'panel', render: () => <Slider label={LONG_NAME} min={0} max={NINE_DIGITS} value={NINE_DIGITS} onChange={() => undefined} format="count" inputs /> },
    blocked: { width: 'panel', render: () => <Slider label="Followers" min={0} max={100} value={40} onChange={() => undefined} format="percent" blocked="Set by the plan" /> },
  },
})
