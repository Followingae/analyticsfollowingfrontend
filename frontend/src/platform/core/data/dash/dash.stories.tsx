import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, LONG_NAME } from '@/platform/kit/fixtures/core'
import { Dash } from './dash'

export default defineStories({
  id: 'core/data/dash', layer: 'core', covers: ['02:dash'],
  waived: {
    loading: 'A dash stands for a value that was read and is not known. While it is read the cell draws a skeleton.',
    'no-data': 'It is the drawing of no data.',
  },
  stories: {
    default: { render: () => <Dash what="Sell price not set" /> },
    'long-name': { render: () => <Dash what={LONG_NAME} /> },
    arabic: { render: () => <Dash what={ARABIC_LINE} /> },
  },
})
