import { defineStories } from '@/platform/kit/define'
import { moneyFilter, type FilterDef, type ViewDef } from './list-state.types'
import { useListState } from './list-state'

const VIEWS: readonly ViewDef[] = [{ id: 'all', label: 'All', own: false }, { id: 'to-price', label: 'To price', own: false, queue: true }]
const FILTERS: readonly FilterDef[] = [{ key: 'city', label: 'City', kind: 'choices', options: [{ value: 'dubai', label: 'Dubai' }] }, moneyFilter('sell', 'sell', 'Sell')]
function Probe() {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS, sort: '-followers' })
    return <p>{`view ${state.view}, ${state.sorts.length} sorts, ${state.selection.ids.size} chosen, shape ${state.shape}`}</p>
  }

export default defineStories({
  id: 'core/lists/list-state', layer: 'core', covers: [],
  waived: {
    loading: 'A hook reads the address, which is always there. It never loads.',
    'long-name': 'A hook draws nothing. The names of views are drawn by SavedViews.',
    arabic: 'A hook draws nothing.',
    'no-data': 'An address without a key of the list is the first view with no filter: the story "default".',
  },
  stories: {
    default: { render: () => <Probe /> },
  },
})
