import { useListState, type FilterDef, type ViewDef } from '@/platform/core/lists/list-state'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { SavedViews } from './saved-views'

const FILTERS: readonly FilterDef[] = []
function Sample({ views }: { views: readonly ViewDef[] }) {
    const state = useListState('kit.sample', { views, filters: FILTERS })
    return <SavedViews label="Views of creators" state={state} />
  }

export default defineStories({
  id: 'core/lists/saved-views', layer: 'core', covers: ['02:saved-views'],
  waived: {
    loading: 'The views a screen declares are drawn at once. A person\'s own views arrive beside them, and their counts when they are known.',
  },
  stories: {
    default: { width: 'fill', render: () => <Sample views={[{ id: 'all', label: 'All', count: 2431, own: false }, { id: 'to-price', label: 'To price', count: 12, own: false, queue: true }, { id: 'rates', label: 'Rates', own: false, href: '/work/rates' }, { id: 'mine', label: 'My shortlist', count: 8, own: true, shared: true }]} /> },
    'long-name': { width: 'fill', render: () => <Sample views={[{ id: 'all', label: LONG_NAME, count: NINE_DIGITS, own: false }, { id: 'b', label: LONG_NAME, count: 1, own: true }]} /> },
    arabic: { width: 'fill', render: () => <Sample views={[{ id: 'all', label: 'All', own: false }, { id: 'b', label: ARABIC_NAME, count: 3, own: true }]} /> },
    'no-data': { width: 'fill', render: () => <Sample views={[{ id: 'all', label: 'All', count: null, own: false }]} /> },
  },
})
