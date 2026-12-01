import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { NumberRoll } from './number-roll'

export default defineStories({
  id: 'core/data/number-roll', layer: 'core', covers: ['01:number-roll'],
  waived: {
    loading: 'While a value is not known the figure around it draws its skeleton. Nothing rolls.',
    arabic: 'It is digits only.',
    'no-data': 'It is drawn only for a value that is known. An unknown figure is Figure\'s to draw.',
  },
  stories: {
    default: { render: () => <NumberRoll value={42} label="42 waiting" /> },
    'long-name': { render: () => <NumberRoll value={NINE_DIGITS} format="exact" /> },
  },
})
