import { defineStories } from '@/platform/kit/define'
import { LONG_NAME } from '@/platform/kit/fixtures/core'
import { ChartTable, Legend } from './palette'

export default defineStories({
  id: 'core/charts/palette', layer: 'core', covers: ['01:chart-palette'],
  waived: {
    loading: 'A legend is static. A chart that loads draws its own skeleton.',
    arabic: 'Series are named by us, in English.',
  },
  stories: {
    default: { render: () => <Legend series={[{ id: 'now', label: 'This month', mark: 'first' }, { id: 'before', label: 'Last month', mark: 'before' }]} /> },
    table: { width: 'panel', render: () => <ChartTable caption="Bookings by month" columns={['Month', 'Bookings']} rows={[{ id: 'oct', label: 'October', values: ['42'] }, { id: 'nov', label: 'November', values: ['51'] }]} /> },
    'long-name': { width: 'panel', render: () => <Legend series={[{ id: 'a', label: LONG_NAME, mark: 'first' }, { id: 'b', label: LONG_NAME, mark: 'second' }, { id: 'c', label: 'Target', mark: 'target' }]} /> },
    'no-data': { width: 'panel', render: () => <ChartTable caption="Bookings by month" columns={['Month', 'Bookings']} rows={[{ id: 'oct', label: 'October', values: [null] }]} /> },
  },
})
