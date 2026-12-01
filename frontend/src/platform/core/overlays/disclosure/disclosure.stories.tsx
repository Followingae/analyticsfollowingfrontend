import { defineStories } from '@/platform/kit/define'
import { ARABIC_LINE, ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { Disclosure } from './disclosure'

export default defineStories({
  id: 'core/overlays/disclosure', layer: 'core', covers: [],
  waived: {
    loading: 'It holds what it is given. What loads inside it draws its own skeleton, and only once it is opened.',
    'no-data': 'With nothing under it, it is not drawn.',
  },
  stories: {
    default: { width: 'panel', render: () => <Disclosure label="Advanced options" count={3} startOpen><p>Options</p></Disclosure> },
    quiet: { width: 'panel', render: () => <Disclosure label="Details" form="quiet"><p>Request id</p></Disclosure> },
    'long-name': { width: 'panel', render: () => <Disclosure label={LONG_NAME} count={NINE_DIGITS} level={2}><p>{LONG_NAME}</p></Disclosure> },
    arabic: { width: 'panel', render: () => <Disclosure label={ARABIC_NAME} open onToggle={() => undefined}><p dir="auto">{ARABIC_LINE}</p></Disclosure> },
  },
})
