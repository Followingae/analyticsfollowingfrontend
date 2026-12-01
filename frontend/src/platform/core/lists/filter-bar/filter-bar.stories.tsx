import { moneyFilter, useListState, type FilterDef, type Preset, type ViewDef } from '@/platform/core/lists/list-state'
import { defineStories } from '@/platform/kit/define'
import { ARABIC_NAME, LONG_NAME, NINE_DIGITS } from '@/platform/kit/fixtures/core'
import { FilterBar } from './filter-bar'

const VIEWS: readonly ViewDef[] = [{ id: 'all', label: 'All', own: false }]
const FILTERS: readonly FilterDef[] = [
    { key: 'city', label: 'City', kind: 'choices', options: [{ value: 'dubai', label: 'Dubai', count: 12 }, { value: 'riyadh', label: 'Riyadh', count: 4 }] },
    { key: 'added', label: 'Added', kind: 'dates' }, { key: 'owner', label: 'Owner', kind: 'person' }, moneyFilter('sell', 'sell', 'Sell'),
  ]
const PRESETS: readonly Preset[] = [{ id: 'mine', label: 'Needs me', count: 3, set: { owner: 'me' } }, { id: 'late', label: 'Late', count: 0, set: { late: '1' } }]
function Sample({ label, presets = PRESETS, form }: { label: string; presets?: readonly Preset[]; form?: 'full' | 'minimal' }) {
    const state = useListState('kit.sample', { views: VIEWS, filters: FILTERS })
    return <FilterBar state={state} filters={FILTERS} presets={presets} search={{ label }} form={form} shapes sorts={[{ value: '-followers', label: 'Most followers' }]} />
  }

export default defineStories({
  id: 'core/lists/filter-bar', layer: 'core', covers: ['02:filter-bar'],
  waived: {
    loading: 'The bar is drawn at once from what the screen declares. A count that is not known yet is left out.',
  },
  stories: {
    default: { width: 'fill', roles: ['founder', 'talent', 'account'], render: () => <Sample label="Search creators" /> },
    minimal: { width: 'fill', render: () => <Sample label="Search creators" form="minimal" /> },
    'long-name': { width: 'fill', render: () => <Sample label={LONG_NAME} presets={[{ id: 'a', label: LONG_NAME, count: NINE_DIGITS, set: {} }]} /> },
    arabic: { width: 'fill', render: () => <Sample label="Search creators" presets={[{ id: 'a', label: ARABIC_NAME, count: 2, set: {} }]} /> },
    'no-data': { width: 'fill', render: () => <Sample label="Search creators" presets={[{ id: 'mine', label: 'Needs me', count: null, set: { owner: 'me' } }]} /> },
  },
})
