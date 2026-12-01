import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Radio } from './radio'

const OPTIONS = [{ value: 'visit', label: 'Visit', line: 'Creators come to the venue.', icon: 'mapPin' }, { value: 'delivery', label: 'Delivery', line: 'The product is sent to them.', icon: 'package' }, { value: 'online', label: 'Online', line: 'Nothing changes hands.', icon: 'globe', blocked: 'Not part of this plan' }] as const

export default defineStories({
  id: 'core/forms/radio', layer: 'core', covers: ['02:radio'],
  waived: {
    loading: 'Its choices are fixed and come with the page.',
  },
  stories: {
    default: { width: 'panel', render: () => <Radio label="How do creators get it?" options={OPTIONS} value="visit" onChange={() => undefined} /> },
    cards: { width: 'fill', render: () => <Radio label="How do creators get it?" options={OPTIONS} value="delivery" onChange={() => undefined} form="cards" /> },
    'long-name': { width: 'panel', render: () => <Radio label={LONG_NAME} options={[{ value: 'a', label: LONG_NAME, line: LONG_NAME }, { value: 'b', label: 'Two' }]} value="a" onChange={() => undefined} form="inline" /> },
    arabic: { width: 'panel', render: () => <Radio label="List" options={[{ value: 'a', label: ARABIC_NAME, line: ARABIC_LINE }, { value: 'b', label: 'Two' }]} value="a" onChange={() => undefined} /> },
    'no-data': { width: 'panel', render: () => <Radio label="How do creators get it?" options={OPTIONS} value={null} onChange={() => undefined} /> },
  },
})
