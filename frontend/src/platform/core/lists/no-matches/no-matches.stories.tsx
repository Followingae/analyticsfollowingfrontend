import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME } from '@/platform/kit/fixtures/core'
import { NoMatches } from './no-matches'

export default defineStories({
  id: 'core/lists/no-matches', layer: 'core', covers: ['02:no-matches'],
  waived: {
    loading: 'It is drawn only after a read that came back with nothing.',
    'no-data': 'It is the drawing of a filtered list without rows.',
  },
  stories: {
    default: { width: 'panel', render: () => <NoMatches noun={{ one: 'creator', many: 'creators' }} onClear={() => undefined} /> },
    search: { width: 'panel', render: () => <NoMatches noun={{ one: 'creator', many: 'creators' }} q="sara" onClear={() => undefined} /> },
    'long-name': { width: 'panel', render: () => <NoMatches noun={{ one: 'creator', many: 'creators' }} q={LONG_NAME} onClear={() => undefined} /> },
    arabic: { width: 'panel', render: () => <NoMatches noun={{ one: 'creator', many: 'creators' }} q={ARABIC_NAME} onClear={() => undefined} /> },
  },
})
