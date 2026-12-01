import { defineStories } from '@/platform/kit/define'
import { LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { MiniBar } from './mini-bar'

export default defineStories({
  id: 'core/charts/mini-bar', layer: 'core', covers: ['01:mini-bar', '02:mini-bar'],
  waived: {
    loading: 'While its numbers are read the row around it draws its skeleton.',
    arabic: 'It is two numbers and a word of ours.',
  },
  stories: {
    default: { render: () => <MiniBar value={9} max={12} fraction label="booked" /> },
    units: { render: () => <MiniBar value={4} max={8} units width={96} label="slots filled" /> },
    over: { render: () => <MiniBar value={14} max={12} mark={10} fraction label="booked" /> },
    'long-name': { width: 'panel', render: () => <MiniBar value={NINE_DIGITS} max={NINE_DIGITS + 1} fraction width="fluid" label={LONG_NAME} /> },
    'no-data': { render: () => <MiniBar value={3} max={null} label="booked" /> },
  },
})
