import { defineStories } from '@/platform/kit/define'
import { NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { LiveMarker } from './live-marker'

export default defineStories({
  id: 'core/lists/live-marker', layer: 'core', covers: ['02:live-marker'],
  waived: {
    arabic: 'It says a number and a word of ours.',
  },
  stories: {
    default: { render: () => <LiveMarker count={3} onMerge={() => undefined} /> },
    updated: { render: () => <LiveMarker count={1} kind="updated" onMerge={() => undefined} /> },
    loading: { render: () => <LiveMarker count={3} onMerge={() => undefined} working="Loading" /> },
    'long-name': { render: () => <LiveMarker count={NINE_DIGITS} onMerge={() => undefined} /> },
    'no-data': { render: () => <LiveMarker count={0} onMerge={() => undefined} /> },
  },
})
