import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { Segmented } from './segmented'

export default defineStories({
  id: 'core/lists/segmented', layer: 'core', covers: ['02:segmented'],
  waived: {
    loading: 'Its options are declared by the screen. Nothing is read.',
    arabic: 'Its options are written by us.',
    'no-data': 'It always has two options or more and one of them is chosen.',
  },
  stories: {
    default: { render: () => <Segmented label="Period" options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} value="month" onChange={() => undefined} /> },
    icons: { render: () => <Segmented label="Shape" options={[{ value: 'table', label: 'Table', icon: 'table2' }, { value: 'grid', label: 'Tiles', icon: 'layoutGrid' }]} value="table" onChange={() => undefined} iconOnly size="sm" /> },
    'long-name': { width: 'panel', render: () => <Segmented label={LONG_NAME} options={[{ value: 'a', label: LONG_NAME }, { value: 'b', label: LONG_NAME }]} value="a" onChange={() => undefined} /> },
  },
})
