import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { BellButton } from './bell-button'

export default defineStories({
  id: 'core/shell/bell-button', layer: 'core', covers: ['02:bell-button'],
  waived: {
    loading: 'Until the count is known the bell stands bare: the story "no-data".',
    arabic: 'It is a glyph and digits.',
  },
  stories: {
    default: { render: () => <BellButton count={3} open={false} onOpen={() => undefined} /> },
    open: { render: () => <BellButton count={0} open onOpen={() => undefined} /> },
    failed: { render: () => <BellButton count={null} failed open={false} onOpen={() => undefined} /> },
    'long-name': { render: () => <BellButton count={NINE_DIGITS} open={false} onOpen={() => undefined} /> },
    'no-data': { render: () => <BellButton count={null} open={false} onOpen={() => undefined} /> },
  },
})
